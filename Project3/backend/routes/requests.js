const express = require('express');
const { db } = require('../config/database');
const { authMiddleware, ownerMiddleware, fosterMiddleware } = require('../middleware/auth');

const router = express.Router();

router.get('/my-requests', authMiddleware, (req, res) => {
  const { status } = req.query;
  let requests;
  
  if (req.user.role === 'owner') {
    const owner = db.prepare('SELECT id FROM pet_owners WHERE user_id = ?').get(req.user.id);
    let query = `
      SELECT fr.*, p.name as pet_name, p.type as pet_type, p.avatar as pet_avatar,
             f.id as foster_id, u.username as foster_name, u.avatar as foster_avatar
      FROM foster_requests fr
      JOIN pets p ON fr.pet_id = p.id
      LEFT JOIN fosters f ON fr.foster_id = f.id
      LEFT JOIN users u ON f.user_id = u.id
      WHERE fr.owner_id = ?
    `;
    const params = [owner.id];
    
    if (status) {
      query += ' AND fr.status = ?';
      params.push(status);
    }
    
    query += ' ORDER BY fr.created_at DESC';
    requests = db.prepare(query).all(...params);
  } else {
    const foster = db.prepare('SELECT id FROM fosters WHERE user_id = ?').get(req.user.id);
    let query = `
      SELECT fr.*, p.name as pet_name, p.type as pet_type, p.avatar as pet_avatar,
             po.id as owner_id, u.username as owner_name, u.avatar as owner_avatar
      FROM foster_requests fr
      JOIN pets p ON fr.pet_id = p.id
      JOIN pet_owners po ON fr.owner_id = po.id
      JOIN users u ON po.user_id = u.id
      WHERE fr.foster_id = ?
    `;
    const params = [foster.id];
    
    if (status) {
      query += ' AND fr.status = ?';
      params.push(status);
    }
    
    query += ' ORDER BY fr.created_at DESC';
    requests = db.prepare(query).all(...params);
  }
  
  res.json(requests);
});

router.get('/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  
  const request = db.prepare(`
    SELECT fr.*, p.name as pet_name, p.type as pet_type, p.breed as pet_breed,
           p.age as pet_age, p.weight as pet_weight, p.description as pet_description,
           p.avatar as pet_avatar,
           po.id as owner_id, uo.username as owner_name, uo.phone as owner_phone,
           uo.email as owner_email, uo.avatar as owner_avatar,
           f.id as foster_id, uf.username as foster_name, uf.phone as foster_phone,
           uf.email as foster_email, uf.avatar as foster_avatar
    FROM foster_requests fr
    JOIN pets p ON fr.pet_id = p.id
    JOIN pet_owners po ON fr.owner_id = po.id
    JOIN users uo ON po.user_id = uo.id
    LEFT JOIN fosters f ON fr.foster_id = f.id
    LEFT JOIN users uf ON f.user_id = uf.id
    WHERE fr.id = ?
  `).get(id);
  
  if (!request) {
    return res.status(404).json({ message: '寄养请求不存在' });
  }
  
  const contract = db.prepare('SELECT * FROM contracts WHERE request_id = ?').get(id);
  request.contract = contract;
  
  const dailyUpdates = db.prepare(`
    SELECT * FROM daily_updates 
    WHERE request_id = ? 
    ORDER BY update_date DESC
  `).all(id);
  
  dailyUpdates.forEach(update => {
    update.photos = db.prepare('SELECT * FROM daily_update_photos WHERE update_id = ?').all(update.id);
  });
  
  request.daily_updates = dailyUpdates;
  
  const petHealthRecords = db.prepare('SELECT * FROM pet_health_records WHERE pet_id = ? ORDER BY record_date DESC').all(request.pet_id);
  request.pet_health_records = petHealthRecords;
  
  res.json(request);
});

router.post('/', authMiddleware, ownerMiddleware, (req, res) => {
  const { pet_id, title, description, start_date, end_date } = req.body;
  
  if (!pet_id || !title || !start_date || !end_date) {
    return res.status(400).json({ message: '请填写所有必填字段' });
  }
  
  const owner = db.prepare('SELECT id FROM pet_owners WHERE user_id = ?').get(req.user.id);
  
  const pet = db.prepare('SELECT * FROM pets WHERE id = ? AND owner_id = ?').get(pet_id, owner.id);
  if (!pet) {
    return res.status(404).json({ message: '宠物不存在' });
  }
  
  const result = db.prepare(`
    INSERT INTO foster_requests (owner_id, pet_id, title, description, start_date, end_date, status)
    VALUES (?, ?, ?, ?, ?, ?, 'open')
  `).run(owner.id, pet_id, title, description || '', start_date, end_date);
  
  res.status(201).json({
    id: result.lastInsertRowid,
    message: '寄养需求发布成功'
  });
});

router.put('/:id', authMiddleware, ownerMiddleware, (req, res) => {
  const { id } = req.params;
  const { title, description, start_date, end_date } = req.body;
  
  const owner = db.prepare('SELECT id FROM pet_owners WHERE user_id = ?').get(req.user.id);
  
  const request = db.prepare('SELECT * FROM foster_requests WHERE id = ? AND owner_id = ?').get(id, owner.id);
  
  if (!request) {
    return res.status(404).json({ message: '寄养请求不存在' });
  }
  
  if (request.status !== 'open') {
    return res.status(400).json({ message: '只能编辑未接单的请求' });
  }
  
  db.prepare(`
    UPDATE foster_requests 
    SET title = ?, description = ?, start_date = ?, end_date = ?
    WHERE id = ?
  `).run(title || request.title, description !== undefined ? description : request.description,
          start_date || request.start_date, end_date || request.end_date, id);
  
  res.json({ message: '寄养需求更新成功' });
});

router.post('/:id/accept', authMiddleware, fosterMiddleware, (req, res) => {
  const { id } = req.params;
  
  const foster = db.prepare('SELECT id FROM fosters WHERE user_id = ?').get(req.user.id);
  
  const request = db.prepare('SELECT * FROM foster_requests WHERE id = ?').get(id);
  
  if (!request) {
    return res.status(404).json({ message: '寄养请求不存在' });
  }
  
  if (request.status !== 'open') {
    return res.status(400).json({ message: '该请求已被接单或已关闭' });
  }
  
  db.prepare(`
    UPDATE foster_requests 
    SET foster_id = ?, status = 'accepted', price = (SELECT price_per_day FROM fosters WHERE id = ?)
    WHERE id = ?
  `).run(foster.id, foster.id, id);
  
  res.json({ message: '接单成功' });
});

router.post('/:id/start', authMiddleware, (req, res) => {
  const { id } = req.params;
  
  const request = db.prepare('SELECT * FROM foster_requests WHERE id = ?').get(id);
  
  if (!request) {
    return res.status(404).json({ message: '寄养请求不存在' });
  }
  
  if (request.status !== 'accepted') {
    return res.status(400).json({ message: '只能启动已接单的请求' });
  }
  
  db.prepare("UPDATE foster_requests SET status = 'in_progress' WHERE id = ?").run(id);
  
  res.json({ message: '寄养服务已开始' });
});

router.post('/:id/complete', authMiddleware, (req, res) => {
  const { id } = req.params;
  
  const request = db.prepare('SELECT * FROM foster_requests WHERE id = ?').get(id);
  
  if (!request) {
    return res.status(404).json({ message: '寄养请求不存在' });
  }
  
  if (request.status !== 'in_progress') {
    return res.status(400).json({ message: '只能完成进行中的请求' });
  }
  
  db.prepare("UPDATE foster_requests SET status = 'completed' WHERE id = ?").run(id);
  
  const deposit = db.prepare(`
    SELECT d.* FROM deposits d
    JOIN contracts c ON d.contract_id = c.id
    WHERE c.request_id = ?
  `).get(id);
  
  if (deposit && deposit.status === 'held') {
    db.prepare("UPDATE deposits SET status = 'released', released_at = CURRENT_TIMESTAMP WHERE id = ?").run(deposit.id);
  }
  
  res.json({ message: '寄养服务已完成，押金已退还' });
});

router.delete('/:id', authMiddleware, ownerMiddleware, (req, res) => {
  const { id } = req.params;
  
  const owner = db.prepare('SELECT id FROM pet_owners WHERE user_id = ?').get(req.user.id);
  
  const request = db.prepare('SELECT * FROM foster_requests WHERE id = ? AND owner_id = ?').get(id, owner.id);
  
  if (!request) {
    return res.status(404).json({ message: '寄养请求不存在' });
  }
  
  if (request.status !== 'open') {
    return res.status(400).json({ message: '只能删除未接单的请求' });
  }
  
  db.prepare('DELETE FROM foster_requests WHERE id = ?').run(id);
  
  res.json({ message: '寄养请求已删除' });
});

module.exports = router;
