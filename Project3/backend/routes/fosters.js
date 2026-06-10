const express = require('express');
const { db } = require('../config/database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.get('/', (req, res) => {
  const { city, minPrice, maxPrice, petType, page = 1, limit = 10 } = req.query;
  
  let query = `
    SELECT f.*, u.username, u.email, u.phone, u.avatar
    FROM fosters f
    JOIN users u ON f.user_id = u.id
    WHERE f.is_verified = 1
  `;
  
  const params = [];
  
  if (city) {
    query += ' AND f.city LIKE ?';
    params.push(`%${city}%`);
  }
  
  if (minPrice) {
    query += ' AND f.price_per_day >= ?';
    params.push(parseFloat(minPrice));
  }
  
  if (maxPrice) {
    query += ' AND f.price_per_day <= ?';
    params.push(parseFloat(maxPrice));
  }
  
  const countQuery = query.replace('SELECT f.*, u.username, u.email, u.phone, u.avatar', 'SELECT COUNT(*) as total');
  const total = db.prepare(countQuery).get(...params).total;
  
  query += ' ORDER BY f.rating DESC, f.review_count DESC LIMIT ? OFFSET ?';
  params.push(parseInt(limit), (parseInt(page) - 1) * parseInt(limit));
  
  const fosters = db.prepare(query).all(...params);
  
  fosters.forEach(foster => {
    const photos = db.prepare('SELECT * FROM foster_photos WHERE foster_id = ?').all(foster.id);
    foster.photos = photos;
  });
  
  res.json({
    fosters,
    total,
    page: parseInt(page),
    limit: parseInt(limit),
    totalPages: Math.ceil(total / parseInt(limit))
  });
});

router.get('/:id', (req, res) => {
  const { id } = req.params;
  
  const foster = db.prepare(`
    SELECT f.*, u.username, u.email, u.phone, u.avatar
    FROM fosters f
    JOIN users u ON f.user_id = u.id
    WHERE f.id = ?
  `).get(id);
  
  if (!foster) {
    return res.status(404).json({ message: '寄养家庭不存在' });
  }
  
  const photos = db.prepare('SELECT * FROM foster_photos WHERE foster_id = ?').all(foster.id);
  foster.photos = photos;
  
  const reviews = db.prepare(`
    SELECT r.*, u.username, u.avatar
    FROM foster_reviews r
    JOIN pet_owners po ON r.owner_id = po.id
    JOIN users u ON po.user_id = u.id
    WHERE r.foster_id = ?
    ORDER BY r.created_at DESC
    LIMIT 10
  `).all(id);
  foster.reviews = reviews;
  
  res.json(foster);
});

router.get('/:id/photos', (req, res) => {
  const { id } = req.params;
  const photos = db.prepare('SELECT * FROM foster_photos WHERE foster_id = ? ORDER BY created_at DESC').all(id);
  res.json(photos);
});

router.post('/:id/photos', authMiddleware, (req, res) => {
  if (req.user.role !== 'foster') {
    return res.status(403).json({ message: '只有寄养家庭可以上传照片' });
  }
  
  const { id } = req.params;
  const { photo_url, description } = req.body;
  
  const foster = db.prepare('SELECT * FROM fosters WHERE id = ? AND user_id = ?').get(id, req.user.id);
  if (!foster) {
    return res.status(404).json({ message: '寄养家庭不存在' });
  }
  
  const result = db.prepare(`
    INSERT INTO foster_photos (foster_id, photo_url, description)
    VALUES (?, ?, ?)
  `).run(id, photo_url, description || '');
  
  res.status(201).json({
    id: result.lastInsertRowid,
    message: '照片上传成功'
  });
});

router.delete('/photos/:photoId', authMiddleware, (req, res) => {
  if (req.user.role !== 'foster') {
    return res.status(403).json({ message: '只有寄养家庭可以删除照片' });
  }
  
  const { photoId } = req.params;
  
  const photo = db.prepare(`
    SELECT fp.* FROM foster_photos fp
    JOIN fosters f ON fp.foster_id = f.id
    WHERE fp.id = ? AND f.user_id = ?
  `).get(photoId, req.user.id);
  
  if (!photo) {
    return res.status(404).json({ message: '照片不存在' });
  }
  
  db.prepare('DELETE FROM foster_photos WHERE id = ?').run(photoId);
  
  res.json({ message: '照片删除成功' });
});

module.exports = router;
