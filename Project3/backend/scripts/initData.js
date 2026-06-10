require('dotenv').config();
const bcrypt = require('bcryptjs');
const { initDatabase, db } = require('../config/database');

async function initData() {
  await initDatabase();

  console.log('Starting data initialization...');

  const hashedPassword = bcrypt.hashSync('123456', 10);

  const users = [
    { username: 'owner1', email: 'owner1@example.com', password: hashedPassword, role: 'owner', phone: '13800138001' },
    { username: 'owner2', email: 'owner2@example.com', password: hashedPassword, role: 'owner', phone: '13800138002' },
    { username: 'foster1', email: 'foster1@example.com', password: hashedPassword, role: 'foster', phone: '13900139001' },
    { username: 'foster2', email: 'foster2@example.com', password: hashedPassword, role: 'foster', phone: '13900139002' },
    { username: 'foster3', email: 'foster3@example.com', password: hashedPassword, role: 'foster', phone: '13900139003' }
  ];

  const insertUser = db.prepare(`
    INSERT OR IGNORE INTO users (username, email, password, role, phone)
    VALUES (?, ?, ?, ?, ?)
  `);

  users.forEach(user => {
    insertUser.run(user.username, user.email, user.password, user.role, user.phone);
  });

  const owner1 = db.prepare("SELECT id FROM users WHERE username = 'owner1'").get();
  const owner2 = db.prepare("SELECT id FROM users WHERE username = 'owner2'").get();
  const foster1 = db.prepare("SELECT id FROM users WHERE username = 'foster1'").get();
  const foster2 = db.prepare("SELECT id FROM users WHERE username = 'foster2'").get();
  const foster3 = db.prepare("SELECT id FROM users WHERE username = 'foster3'").get();

  const insertOwner = db.prepare(`
    INSERT OR IGNORE INTO pet_owners (user_id, real_name, address, city, emergency_contact_name, emergency_contact_phone)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  insertOwner.run(owner1.id, '张小明', '北京市朝阳区建国路88号', '北京市', '李小红', '13811111111');
  insertOwner.run(owner2.id, '王大力', '北京市海淀区中关村大街1号', '北京市', '赵小美', '13822222222');

  const insertFoster = db.prepare(`
    INSERT OR IGNORE INTO fosters (user_id, real_name, address, city, experience_years, description, home_environment, price_per_day, rating, review_count, is_verified, latitude, longitude)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertFoster.run(foster1.id, '陈阿姨', '北京市朝阳区望京西园', '北京市', 5, '我是一位资深宠物爱好者，有5年的宠物寄养经验，家里有独立的宠物活动空间，会像对待自己孩子一样照顾您的爱宠。', '三室一厅，有独立阳台和宠物活动区，全天候有人陪伴', 80, 4.8, 25, 1, 39.9892, 116.4714);
  insertFoster.run(foster2.id, '刘叔叔', '北京市海淀区西三旗', '北京市', 3, '退休老教师，热爱小动物，时间充裕，有丰富的养猫养狗经验，提供一对一贴心服务。', '两室一厅，小区环境优美，有花园可以遛狗', 60, 4.6, 18, 1, 40.0566, 116.3588);
  insertFoster.run(foster3.id, '周小妹', '北京市西城区金融街', '北京市', 2, '年轻宠物达人，养过各种宠物，熟悉宠物行为训练，提供专业的寄养服务和日常训练。', '大一居，有专门的宠物房间，配备各种宠物玩具', 100, 4.9, 12, 1, 39.9128, 116.3636);

  const fosterIds = db.prepare('SELECT id, user_id FROM fosters').all();

  const insertFosterPhoto = db.prepare(`
    INSERT INTO foster_photos (foster_id, photo_url, description)
    VALUES (?, ?, ?)
  `);

  fosterIds.forEach(foster => {
    insertFosterPhoto.run(foster.id, `https://picsum.photos/400/300?random=${foster.id * 3 + 1}`, '客厅环境');
    insertFosterPhoto.run(foster.id, `https://picsum.photos/400/300?random=${foster.id * 3 + 2}`, '宠物活动区');
    insertFosterPhoto.run(foster.id, `https://picsum.photos/400/300?random=${foster.id * 3 + 3}`, '阳台景观');
  });

  const petOwners = db.prepare('SELECT id, user_id FROM pet_owners').all();

  const insertPet = db.prepare(`
    INSERT INTO pets (owner_id, name, type, breed, age, weight, gender, description, avatar)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  if (petOwners.length >= 1) {
    insertPet.run(petOwners[0].id, '豆豆', '狗', '金毛犬', 3, 25.5, '公', '性格温顺，喜欢玩耍，已接种全部疫苗，不拆家。', 'https://picsum.photos/200/200?random=101');
    insertPet.run(petOwners[0].id, '咪咪', '猫', '英国短毛猫', 2, 4.5, '母', '粘人可爱，喜欢睡觉，已绝育已接种疫苗。', 'https://picsum.photos/200/200?random=102');
  }

  if (petOwners.length >= 2) {
    insertPet.run(petOwners[1].id, '旺财', '狗', '柯基', 4, 12.0, '公', '活泼好动，聪明伶俐，会多种技能。', 'https://picsum.photos/200/200?random=103');
  }

  const pets = db.prepare('SELECT id FROM pets').all();

  const insertHealthRecord = db.prepare(`
    INSERT INTO pet_health_records (pet_id, record_type, title, description, record_date)
    VALUES (?, ?, ?, ?, ?)
  `);

  if (pets.length >= 1) {
    insertHealthRecord.run(pets[0].id, 'vaccination', '狂犬疫苗接种', '已接种年度狂犬疫苗', '2024-01-15');
    insertHealthRecord.run(pets[0].id, 'checkup', '年度体检', '体检各项指标正常，身体健康', '2024-02-20');
    insertHealthRecord.run(pets[0].id, 'vaccination', '六联疫苗', '已接种六联疫苗', '2024-03-10');
  }

  if (pets.length >= 2) {
    insertHealthRecord.run(pets[1].id, 'vaccination', '猫三联疫苗', '已接种猫三联疫苗', '2024-01-20');
    insertHealthRecord.run(pets[1].id, 'checkup', '常规体检', '体重正常，牙齿健康', '2024-04-15');
  }

  const insertRequest = db.prepare(`
    INSERT INTO foster_requests (owner_id, pet_id, foster_id, title, description, start_date, end_date, price, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  if (petOwners.length >= 1 && pets.length >= 1 && fosterIds.length >= 1) {
    insertRequest.run(
      petOwners[0].id,
      pets[0].id,
      fosterIds[0].id,
      '国庆假期金毛寄养',
      '国庆外出旅游7天，需要寄养我家金毛豆豆，豆豆性格温顺，每天需要遛两次。',
      '2024-10-01',
      '2024-10-07',
      80,
      'completed'
    );
  }

  if (petOwners.length >= 1 && pets.length >= 2 && fosterIds.length >= 2) {
    insertRequest.run(
      petOwners[0].id,
      pets[1].id,
      fosterIds[1].id,
      '猫咪寄养一周',
      '出差一周，需要寄养我家英短咪咪，咪咪比较独立，不需要遛。',
      '2024-11-15',
      '2024-11-22',
      60,
      'in_progress'
    );
  }

  if (petOwners.length >= 1 && pets.length >= 1) {
    insertRequest.run(
      petOwners[0].id,
      pets[0].id,
      null,
      '春节假期金毛寄养',
      '春节回老家，需要寄养我家金毛豆豆，大约10天。豆豆性格很好，不挑食。',
      '2025-01-28',
      '2025-02-07',
      null,
      'open'
    );
  }

  const requests = db.prepare("SELECT * FROM foster_requests WHERE status != 'open'").all();

  const insertContract = db.prepare(`
    INSERT OR IGNORE INTO contracts (request_id, owner_id, foster_id, terms, deposit_amount, status, owner_signed, foster_signed, signed_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  requests.forEach(request => {
    const days = Math.ceil((new Date(request.end_date) - new Date(request.start_date)) / (1000 * 60 * 60 * 24));
    const deposit = request.price * days;
    
    insertContract.run(
      request.id,
      request.owner_id,
      request.foster_id,
      '双方同意按照平台规则进行宠物寄养服务。宠物主人需支付全额押金作为保障。寄养期间寄养家庭需每日上传宠物照片和视频，确保宠物健康安全。寄养结束后，经宠物主人确认宠物状态良好，押金将全额退还。',
      deposit,
      'signed',
      1,
      1,
      request.created_at
    );
  });

  const contracts = db.prepare("SELECT * FROM contracts WHERE status = 'signed'").all();

  const insertDeposit = db.prepare(`
    INSERT OR IGNORE INTO deposits (contract_id, amount, status, released_at)
    VALUES (?, ?, ?, ?)
  `);

  contracts.forEach(contract => {
    const request = db.prepare('SELECT status FROM foster_requests WHERE id = ?').get(contract.request_id);
    const released = request.status === 'completed' ? contract.signed_at : null;
    const status = request.status === 'completed' ? 'released' : 'held';
    
    insertDeposit.run(contract.id, contract.deposit_amount, status, released);
  });

  const insertDailyUpdate = db.prepare(`
    INSERT INTO daily_updates (request_id, foster_id, content, update_date)
    VALUES (?, ?, ?, ?)
  `);

  const insertDailyPhoto = db.prepare(`
    INSERT INTO daily_update_photos (update_id, photo_url)
    VALUES (?, ?)
  `);

  requests.forEach(request => {
    if (request.status === 'completed' || request.status === 'in_progress') {
      const startDate = new Date(request.start_date);
      const endDate = new Date(request.status === 'completed' ? request.end_date : new Date());
      
      let currentDate = new Date(startDate);
      let day = 1;
      
      while (currentDate <= endDate && day <= 7) {
        const dateStr = currentDate.toISOString().split('T')[0];
        
        const result = insertDailyUpdate.run(
          request.id,
          request.foster_id,
          `第${day}天：豆豆今天状态很好，早上吃了一大碗狗粮，下午带它去公园玩了一个小时，它玩得特别开心！晚上也乖乖睡觉了。`,
          dateStr
        );
        
        insertDailyPhoto.run(result.lastInsertRowid, `https://picsum.photos/400/300?random=${request.id * 10 + day * 2}`);
        insertDailyPhoto.run(result.lastInsertRowid, `https://picsum.photos/400/300?random=${request.id * 10 + day * 2 + 1}`);
        
        currentDate.setDate(currentDate.getDate() + 1);
        day++;
      }
    }
  });

  const insertReview = db.prepare(`
    INSERT OR IGNORE INTO foster_reviews (foster_id, owner_id, request_id, rating, comment)
    VALUES (?, ?, ?, ?, ?)
  `);

  const completedRequests = db.prepare("SELECT * FROM foster_requests WHERE status = 'completed'").all();

  completedRequests.forEach(request => {
    insertReview.run(
      request.foster_id,
      request.owner_id,
      request.id,
      5,
      '非常满意的寄养体验！寄养家庭非常负责，每天都会发照片和视频，让我很放心。宠物回来状态也很好，下次还会选择这家。'
    );
  });

  const allReviews = db.prepare('SELECT foster_id, AVG(rating) as avg_rating, COUNT(*) as count FROM foster_reviews GROUP BY foster_id').all();
  
  allReviews.forEach(review => {
    db.prepare('UPDATE fosters SET rating = ?, review_count = ? WHERE id = ?').run(review.avg_rating, review.count, review.foster_id);
  });

  console.log('Data initialization completed successfully!');
  console.log('');
  console.log('Test accounts:');
  console.log('  Owner accounts:');
  console.log('    - owner1 / 123456 (Pet owner with 2 pets)');
  console.log('    - owner2 / 123456 (Pet owner with 1 pet)');
  console.log('  Foster accounts:');
  console.log('    - foster1 / 123456 (Foster with 5 years experience)');
  console.log('    - foster2 / 123456 (Foster with 3 years experience)');
  console.log('    - foster3 / 123456 (Foster with 2 years experience)');
}

initData().catch(console.error);
