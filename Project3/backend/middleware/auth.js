const jwt = require('jsonwebtoken');
const { db } = require('../config/database');

const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ message: '未授权，拒绝访问' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = db.prepare('SELECT id, username, email, role FROM users WHERE id = ?').get(decoded.userId);
    
    if (!user) {
      return res.status(401).json({ message: '用户不存在' });
    }
    
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: '令牌无效' });
  }
};

const fosterMiddleware = (req, res, next) => {
  if (req.user.role !== 'foster') {
    return res.status(403).json({ message: '需要寄养家庭权限' });
  }
  next();
};

const ownerMiddleware = (req, res, next) => {
  if (req.user.role !== 'owner') {
    return res.status(403).json({ message: '需要宠物主人权限' });
  }
  next();
};

module.exports = { authMiddleware, fosterMiddleware, ownerMiddleware };
