const express = require('express');
const { db } = require('../config/database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.post('/request/:requestId', authMiddleware, (req, res) => {
  const { requestId } = req.params;
  const { terms } = req.body;
  
  const request = db.prepare('SELECT * FROM foster_requests WHERE id = ?').get(requestId);
  
  if (!request) {
    return res.status(404).json({ message: '寄养请求不存在' });
  }
  
  if (request.status !== 'accepted') {
    return res.status(400).json({ message: '只能为已接单的请求创建合同' });
  }
  
  const existingContract = db.prepare('SELECT * FROM contracts WHERE request_id = ?').get(requestId);
  if (existingContract) {
    return res.status(400).json({ message: '该请求已有合同' });
  }
  
  const ownerSigned = req.user.role === 'owner' ? 1 : 0;
  const fosterSigned = req.user.role === 'foster' ? 1 : 0;
  
  const days = Math.ceil((new Date(request.end_date) - new Date(request.start_date)) / (1000 * 60 * 60 * 24));
  const depositAmount = request.price * days;
  
  const result = db.prepare(`
    INSERT INTO contracts (request_id, owner_id, foster_id, terms, deposit_amount, owner_signed, foster_signed)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(requestId, request.owner_id, request.foster_id, 
         terms || '双方同意按照平台规则进行宠物寄养服务，宠物主人需支付押金作为保障。寄养期间寄养家庭需每日上传宠物照片和视频。',
         depositAmount, ownerSigned, fosterSigned);
  
  if (ownerSigned && fosterSigned) {
    db.prepare(`
      UPDATE contracts SET status = 'signed', signed_at = CURRENT_TIMESTAMP WHERE id = ?
    `).run(result.lastInsertRowid);
    
    db.prepare(`
      INSERT INTO deposits (contract_id, amount, status)
      VALUES (?, ?, 'held')
    `).run(result.lastInsertRowid, depositAmount);
    
    db.prepare("UPDATE foster_requests SET status = 'accepted' WHERE id = ?").run(requestId);
  }
  
  res.status(201).json({
    id: result.lastInsertRowid,
    message: '合同创建成功'
  });
});

router.get('/request/:requestId', authMiddleware, (req, res) => {
  const { requestId } = req.params;
  
  const contract = db.prepare(`
    SELECT c.*, 
           uo.username as owner_name, uo.email as owner_email,
           uf.username as foster_name, uf.email as foster_email
    FROM contracts c
    JOIN pet_owners po ON c.owner_id = po.id
    JOIN users uo ON po.user_id = uo.id
    JOIN fosters f ON c.foster_id = f.id
    JOIN users uf ON f.user_id = uf.id
    WHERE c.request_id = ?
  `).get(requestId);
  
  if (!contract) {
    return res.status(404).json({ message: '合同不存在' });
  }
  
  const deposit = db.prepare('SELECT * FROM deposits WHERE contract_id = ?').get(contract.id);
  contract.deposit = deposit;
  
  res.json(contract);
});

router.post('/:id/sign', authMiddleware, (req, res) => {
  const { id } = req.params;
  
  const contract = db.prepare('SELECT * FROM contracts WHERE id = ?').get(id);
  
  if (!contract) {
    return res.status(404).json({ message: '合同不存在' });
  }
  
  if (contract.status === 'signed') {
    return res.status(400).json({ message: '合同已签署' });
  }
  
  let ownerSigned = contract.owner_signed;
  let fosterSigned = contract.foster_signed;
  
  if (req.user.role === 'owner') {
    const owner = db.prepare('SELECT id FROM pet_owners WHERE user_id = ?').get(req.user.id);
    if (owner.id !== contract.owner_id) {
      return res.status(403).json({ message: '您不是该合同的宠物主人' });
    }
    ownerSigned = 1;
  } else {
    const foster = db.prepare('SELECT id FROM fosters WHERE user_id = ?').get(req.user.id);
    if (foster.id !== contract.foster_id) {
      return res.status(403).json({ message: '您不是该合同的寄养家庭' });
    }
    fosterSigned = 1;
  }
  
  let status = 'pending';
  let signedAt = null;
  
  if (ownerSigned && fosterSigned) {
    status = 'signed';
    signedAt = new Date().toISOString();
    
    const existingDeposit = db.prepare('SELECT * FROM deposits WHERE contract_id = ?').get(id);
    if (!existingDeposit) {
      db.prepare(`
        INSERT INTO deposits (contract_id, amount, status)
        VALUES (?, ?, 'held')
      `).run(id, contract.deposit_amount);
    }
  }
  
  db.prepare(`
    UPDATE contracts 
    SET owner_signed = ?, foster_signed = ?, status = ?, signed_at = ?
    WHERE id = ?
  `).run(ownerSigned, fosterSigned, status, signedAt, id);
  
  res.json({ message: '合同签署成功' });
});

module.exports = router;
