const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../config/database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.post('/register', (req, res) => {
  const { username, email, password, role, phone } = req.body;

  if (!username || !email || !password || !role) {
    return res.status(400).json({ message: '请填写所有必填字段' });
  }

  if (!['owner', 'foster'].includes(role)) {
    return res.status(400).json({ message: '角色无效' });
  }

  const existingUser = db.prepare('SELECT id FROM users WHERE username = ? OR email = ?').get(username, email);
  if (existingUser) {
    return res.status(400).json({ message: '用户名或邮箱已存在' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);

  const insertUser = db.prepare(`
    INSERT INTO users (username, email, password, role, phone)
    VALUES (?, ?, ?, ?, ?)
  `);

  const result = insertUser.run(username, email, hashedPassword, role, phone || null);
  const userId = result.lastInsertRowid;

  if (role === 'owner') {
    db.prepare('INSERT INTO pet_owners (user_id) VALUES (?)').run(userId);
  } else {
    db.prepare(`
      INSERT INTO fosters (user_id, real_name, description, price_per_day)
      VALUES (?, ?, ?, ?)
    `).run(userId, '', '欢迎来到我的寄养家庭，我会好好照顾您的宠物！', 50);
  }

  const token = jwt.sign({ userId, role }, process.env.JWT_SECRET, { expiresIn: '7d' });

  const user = db.prepare('SELECT id, username, email, role, phone FROM users WHERE id = ?').get(userId);

  res.status(201).json({
    message: '注册成功',
    token,
    user
  });
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: '请填写用户名和密码' });
  }

  const user = db.prepare('SELECT * FROM users WHERE username = ? OR email = ?').get(username, username);
  
  if (!user) {
    return res.status(400).json({ message: '用户名或密码错误' });
  }

  const isValidPassword = bcrypt.compareSync(password, user.password);
  if (!isValidPassword) {
    return res.status(400).json({ message: '用户名或密码错误' });
  }

  const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

  const { password: _, ...userWithoutPassword } = user;

  res.json({
    message: '登录成功',
    token,
    user: userWithoutPassword
  });
});

router.get('/profile', authMiddleware, (req, res) => {
  const user = req.user;
  
  let profileData = null;
  if (user.role === 'owner') {
    profileData = db.prepare('SELECT * FROM pet_owners WHERE user_id = ?').get(user.id);
  } else {
    profileData = db.prepare('SELECT * FROM fosters WHERE user_id = ?').get(user.id);
  }

  res.json({
    user,
    profile: profileData
  });
});

router.put('/profile', authMiddleware, (req, res) => {
  const user = req.user;
  const { phone, avatar, ...profileFields } = req.body;

  if (phone) {
    db.prepare('UPDATE users SET phone = ? WHERE id = ?').run(phone, user.id);
  }

  if (avatar) {
    db.prepare('UPDATE users SET avatar = ? WHERE id = ?').run(avatar, user.id);
  }

  if (Object.keys(profileFields).length > 0) {
    if (user.role === 'owner') {
      const fields = Object.keys(profileFields);
      const values = Object.values(profileFields);
      const setClause = fields.map(f => `${f} = ?`).join(', ');
      db.prepare(`UPDATE pet_owners SET ${setClause} WHERE user_id = ?`).run(...values, user.id);
    } else {
      const fields = Object.keys(profileFields);
      const values = Object.values(profileFields);
      const setClause = fields.map(f => `${f} = ?`).join(', ');
      db.prepare(`UPDATE fosters SET ${setClause} WHERE user_id = ?`).run(...values, user.id);
    }
  }

  const updatedUser = db.prepare('SELECT id, username, email, role, phone, avatar FROM users WHERE id = ?').get(user.id);
  
  let updatedProfile = null;
  if (user.role === 'owner') {
    updatedProfile = db.prepare('SELECT * FROM pet_owners WHERE user_id = ?').get(user.id);
  } else {
    updatedProfile = db.prepare('SELECT * FROM fosters WHERE user_id = ?').get(user.id);
  }

  res.json({
    message: '资料更新成功',
    user: updatedUser,
    profile: updatedProfile
  });
});

module.exports = router;
