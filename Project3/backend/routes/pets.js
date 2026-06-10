const express = require('express');
const { db } = require('../config/database');
const { authMiddleware, ownerMiddleware } = require('../middleware/auth');

const router = express.Router();

router.get('/my-pets', authMiddleware, ownerMiddleware, (req, res) => {
  const owner = db.prepare('SELECT id FROM pet_owners WHERE user_id = ?').get(req.user.id);
  
  const pets = db.prepare('SELECT * FROM pets WHERE owner_id = ? ORDER BY created_at DESC').all(owner.id);
  
  pets.forEach(pet => {
    const healthRecords = db.prepare('SELECT * FROM pet_health_records WHERE pet_id = ? ORDER BY record_date DESC').all(pet.id);
    pet.health_records = healthRecords;
  });
  
  res.json(pets);
});

router.get('/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  
  const pet = db.prepare('SELECT * FROM pets WHERE id = ?').get(id);
  
  if (!pet) {
    return res.status(404).json({ message: '宠物不存在' });
  }
  
  const healthRecords = db.prepare('SELECT * FROM pet_health_records WHERE pet_id = ? ORDER BY record_date DESC').all(id);
  pet.health_records = healthRecords;
  
  res.json(pet);
});

router.post('/', authMiddleware, ownerMiddleware, (req, res) => {
  const { name, type, breed, age, weight, gender, description, avatar } = req.body;
  
  if (!name || !type) {
    return res.status(400).json({ message: '请填写宠物名称和类型' });
  }
  
  const owner = db.prepare('SELECT id FROM pet_owners WHERE user_id = ?').get(req.user.id);
  
  const result = db.prepare(`
    INSERT INTO pets (owner_id, name, type, breed, age, weight, gender, description, avatar)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(owner.id, name, type, breed || '', age || null, weight || null, gender || '', description || '', avatar || '');
  
  res.status(201).json({
    id: result.lastInsertRowid,
    message: '宠物添加成功'
  });
});

router.put('/:id', authMiddleware, ownerMiddleware, (req, res) => {
  const { id } = req.params;
  const { name, type, breed, age, weight, gender, description, avatar } = req.body;
  
  const owner = db.prepare('SELECT id FROM pet_owners WHERE user_id = ?').get(req.user.id);
  
  const pet = db.prepare('SELECT * FROM pets WHERE id = ? AND owner_id = ?').get(id, owner.id);
  
  if (!pet) {
    return res.status(404).json({ message: '宠物不存在' });
  }
  
  db.prepare(`
    UPDATE pets 
    SET name = ?, type = ?, breed = ?, age = ?, weight = ?, gender = ?, description = ?, avatar = ?
    WHERE id = ?
  `).run(name || pet.name, type || pet.type, breed !== undefined ? breed : pet.breed, 
          age !== undefined ? age : pet.age,
          weight !== undefined ? weight : pet.weight,
          gender !== undefined ? gender : pet.gender,
          description !== undefined ? description : pet.description,
          avatar !== undefined ? avatar : pet.avatar,
          id);
  
  res.json({ message: '宠物信息更新成功' });
});

router.delete('/:id', authMiddleware, ownerMiddleware, (req, res) => {
  const { id } = req.params;
  
  const owner = db.prepare('SELECT id FROM pet_owners WHERE user_id = ?').get(req.user.id);
  
  const pet = db.prepare('SELECT * FROM pets WHERE id = ? AND owner_id = ?').get(id, owner.id);
  
  if (!pet) {
    return res.status(404).json({ message: '宠物不存在' });
  }
  
  db.prepare('DELETE FROM pets WHERE id = ?').run(id);
  
  res.json({ message: '宠物删除成功' });
});

router.post('/:id/health-records', authMiddleware, ownerMiddleware, (req, res) => {
  const { id } = req.params;
  const { record_type, title, description, record_date } = req.body;
  
  if (!record_type || !title || !record_date) {
    return res.status(400).json({ message: '请填写所有必填字段' });
  }
  
  const owner = db.prepare('SELECT id FROM pet_owners WHERE user_id = ?').get(req.user.id);
  
  const pet = db.prepare('SELECT * FROM pets WHERE id = ? AND owner_id = ?').get(id, owner.id);
  
  if (!pet) {
    return res.status(404).json({ message: '宠物不存在' });
  }
  
  const result = db.prepare(`
    INSERT INTO pet_health_records (pet_id, record_type, title, description, record_date)
    VALUES (?, ?, ?, ?, ?)
  `).run(id, record_type, title, description || '', record_date);
  
  res.status(201).json({
    id: result.lastInsertRowid,
    message: '健康记录添加成功'
  });
});

router.get('/:id/health-records', authMiddleware, (req, res) => {
  const { id } = req.params;
  
  const records = db.prepare('SELECT * FROM pet_health_records WHERE pet_id = ? ORDER BY record_date DESC').all(id);
  
  res.json(records);
});

router.delete('/health-records/:recordId', authMiddleware, ownerMiddleware, (req, res) => {
  const { recordId } = req.params;
  
  const owner = db.prepare('SELECT id FROM pet_owners WHERE user_id = ?').get(req.user.id);
  
  const record = db.prepare(`
    SELECT phr.* FROM pet_health_records phr
    JOIN pets p ON phr.pet_id = p.id
    WHERE phr.id = ? AND p.owner_id = ?
  `).get(recordId, owner.id);
  
  if (!record) {
    return res.status(404).json({ message: '健康记录不存在' });
  }
  
  db.prepare('DELETE FROM pet_health_records WHERE id = ?').run(recordId);
  
  res.json({ message: '健康记录删除成功' });
});

module.exports = router;
