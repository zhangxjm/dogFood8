const express = require('express');
const { db } = require('../config/database');
const { authMiddleware, fosterMiddleware } = require('../middleware/auth');

const router = express.Router();

router.get('/request/:requestId', authMiddleware, (req, res) => {
  const { requestId } = req.params;
  
  const updates = db.prepare(`
    SELECT du.*, u.username as foster_name, u.avatar as foster_avatar
    FROM daily_updates du
    JOIN fosters f ON du.foster_id = f.id
    JOIN users u ON f.user_id = u.id
    WHERE du.request_id = ?
    ORDER BY du.update_date DESC
  `).all(requestId);
  
  updates.forEach(update => {
    update.photos = db.prepare('SELECT * FROM daily_update_photos WHERE update_id = ?').all(update.id);
  });
  
  res.json(updates);
});

router.post('/request/:requestId', authMiddleware, fosterMiddleware, (req, res) => {
  const { requestId } = req.params;
  const { content, update_date, photos } = req.body;
  
  if (!content || !update_date) {
    return res.status(400).json({ message: '请填写所有必填字段' });
  }
  
  const foster = db.prepare('SELECT id FROM fosters WHERE user_id = ?').get(req.user.id);
  
  const request = db.prepare('SELECT * FROM foster_requests WHERE id = ? AND foster_id = ?').get(requestId, foster.id);
  
  if (!request) {
    return res.status(404).json({ message: '寄养请求不存在' });
  }
  
  if (request.status !== 'in_progress') {
    return res.status(400).json({ message: '只能为进行中的寄养服务发布每日更新' });
  }
  
  const result = db.prepare(`
    INSERT INTO daily_updates (request_id, foster_id, content, update_date)
    VALUES (?, ?, ?, ?)
  `).run(requestId, foster.id, content, update_date);
  
  const updateId = result.lastInsertRowid;
  
  if (photos && photos.length > 0) {
    const insertPhoto = db.prepare('INSERT INTO daily_update_photos (update_id, photo_url) VALUES (?, ?)');
    photos.forEach(photo => {
      insertPhoto.run(updateId, photo);
    });
  }
  
  res.status(201).json({
    id: updateId,
    message: '每日更新发布成功'
  });
});

router.get('/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  
  const update = db.prepare(`
    SELECT du.*, u.username as foster_name, u.avatar as foster_avatar
    FROM daily_updates du
    JOIN fosters f ON du.foster_id = f.id
    JOIN users u ON f.user_id = u.id
    WHERE du.id = ?
  `).get(id);
  
  if (!update) {
    return res.status(404).json({ message: '每日更新不存在' });
  }
  
  update.photos = db.prepare('SELECT * FROM daily_update_photos WHERE update_id = ?').all(id);
  
  res.json(update);
});

router.delete('/:id', authMiddleware, fosterMiddleware, (req, res) => {
  const { id } = req.params;
  
  const foster = db.prepare('SELECT id FROM fosters WHERE user_id = ?').get(req.user.id);
  
  const update = db.prepare('SELECT * FROM daily_updates WHERE id = ? AND foster_id = ?').get(id, foster.id);
  
  if (!update) {
    return res.status(404).json({ message: '每日更新不存在' });
  }
  
  db.prepare('DELETE FROM daily_updates WHERE id = ?').run(id);
  
  res.json({ message: '每日更新已删除' });
});

module.exports = router;
