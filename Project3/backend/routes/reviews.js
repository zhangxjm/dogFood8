const express = require('express');
const { db } = require('../config/database');
const { authMiddleware, ownerMiddleware } = require('../middleware/auth');

const router = express.Router();

router.get('/foster/:fosterId', (req, res) => {
  const { fosterId } = req.params;
  const { page = 1, limit = 10 } = req.query;
  
  const count = db.prepare('SELECT COUNT(*) as total FROM foster_reviews WHERE foster_id = ?').get(fosterId).total;
  
  const reviews = db.prepare(`
    SELECT r.*, u.username, u.avatar
    FROM foster_reviews r
    JOIN pet_owners po ON r.owner_id = po.id
    JOIN users u ON po.user_id = u.id
    WHERE r.foster_id = ?
    ORDER BY r.created_at DESC
    LIMIT ? OFFSET ?
  `).all(fosterId, parseInt(limit), (parseInt(page) - 1) * parseInt(limit));
  
  res.json({
    reviews,
    total: count,
    page: parseInt(page),
    limit: parseInt(limit),
    totalPages: Math.ceil(count / parseInt(limit))
  });
});

router.post('/request/:requestId', authMiddleware, ownerMiddleware, (req, res) => {
  const { requestId } = req.params;
  const { rating, comment } = req.body;
  
  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ message: '评分必须在1-5之间' });
  }
  
  const owner = db.prepare('SELECT id FROM pet_owners WHERE user_id = ?').get(req.user.id);
  
  const request = db.prepare('SELECT * FROM foster_requests WHERE id = ? AND owner_id = ?').get(requestId, owner.id);
  
  if (!request) {
    return res.status(404).json({ message: '寄养请求不存在' });
  }
  
  if (request.status !== 'completed') {
    return res.status(400).json({ message: '只能评价已完成的寄养服务' });
  }
  
  const existingReview = db.prepare('SELECT * FROM foster_reviews WHERE request_id = ?').get(requestId);
  if (existingReview) {
    return res.status(400).json({ message: '您已经评价过该服务' });
  }
  
  const result = db.prepare(`
    INSERT INTO foster_reviews (foster_id, owner_id, request_id, rating, comment)
    VALUES (?, ?, ?, ?, ?)
  `).run(request.foster_id, owner.id, requestId, rating, comment || '');
  
  const avgRating = db.prepare(`
    SELECT AVG(rating) as avg_rating, COUNT(*) as review_count
    FROM foster_reviews
    WHERE foster_id = ?
  `).get(request.foster_id);
  
  db.prepare(`
    UPDATE fosters SET rating = ?, review_count = ? WHERE id = ?
  `).run(avgRating.avg_rating || 0, avgRating.review_count || 0, request.foster_id);
  
  res.status(201).json({
    id: result.lastInsertRowid,
    message: '评价发布成功'
  });
});

module.exports = router;
