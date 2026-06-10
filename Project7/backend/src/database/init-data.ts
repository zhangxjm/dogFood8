import 'reflect-metadata';
import * as fs from 'fs';
import * as path from 'path';
import initSqlJs from 'sql.js';
import { v4 as uuidv4 } from 'uuid';

async function initData() {
  const dbDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
  const dbPath = path.join(dbDir, 'port.db');

  const SQL = await initSqlJs();
  let db;

  if (fs.existsSync(dbPath)) {
    const buf = fs.readFileSync(dbPath);
    db = new SQL.Database(new Uint8Array(buf));
    const count = db.exec('SELECT COUNT(*) as c FROM ships')[0]?.values[0][0] || 0;
    if (count > 0) {
      console.log('[Init] Data already exists, skipping initialization');
      db.close();
      return;
    }
  } else {
    db = new SQL.Database();
  }

  db.run(`
CREATE TABLE IF NOT EXISTS ships (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, imoNumber TEXT DEFAULT '',
  length REAL DEFAULT 0, capacity INTEGER DEFAULT 0, containersOnBoard INTEGER DEFAULT 0,
  x REAL DEFAULT 0, y REAL DEFAULT 0, z REAL DEFAULT 0, rotation REAL DEFAULT 0,
  destination TEXT DEFAULT '', status TEXT DEFAULT 'anchored', targetBerth INTEGER DEFAULT 0,
  speed REAL DEFAULT 0, flag TEXT DEFAULT '', agent TEXT DEFAULT '',
  eta TEXT DEFAULT '', etd TEXT DEFAULT '',
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP, updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS containers (
  id TEXT PRIMARY KEY, code TEXT NOT NULL, size TEXT DEFAULT '20ft',
  content TEXT DEFAULT '', weight REAL DEFAULT 0, status TEXT DEFAULT 'stacked',
  x REAL DEFAULT 0, y REAL DEFAULT 0, z REAL DEFAULT 0, stackYard TEXT DEFAULT '',
  bay INTEGER DEFAULT 0, row INTEGER DEFAULT 0, tier INTEGER DEFAULT 0,
  fromPort TEXT DEFAULT '', toPort TEXT DEFAULT '', carrier TEXT DEFAULT '',
  owner TEXT DEFAULT '', customsStatus TEXT DEFAULT '',
  currentShipId TEXT DEFAULT '', targetCraneId TEXT DEFAULT '',
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP, updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS cranes (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, type TEXT DEFAULT 'quay',
  status TEXT DEFAULT 'idle', x REAL DEFAULT 0, y REAL DEFAULT 0, z REAL DEFAULT 0,
  rotation REAL DEFAULT 0, trolleyX REAL DEFAULT 0, liftHeight REAL DEFAULT 0,
  currentContainerId TEXT DEFAULT '', targetContainerId TEXT DEFAULT '',
  targetX REAL DEFAULT 0, targetZ REAL DEFAULT 0, efficiency INTEGER DEFAULT 0,
  totalMoves INTEGER DEFAULT 0, operatorName TEXT DEFAULT '', lastMaintenance TEXT DEFAULT '',
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP, updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS operations (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, type TEXT DEFAULT 'move',
  status TEXT DEFAULT 'pending', priority TEXT DEFAULT 'medium',
  targetType TEXT DEFAULT '', targetId TEXT DEFAULT '', craneId TEXT DEFAULT '',
  shipId TEXT DEFAULT '', containerId TEXT DEFAULT '',
  fromX REAL DEFAULT 0, fromY REAL DEFAULT 0, fromZ REAL DEFAULT 0,
  toX REAL DEFAULT 0, toY REAL DEFAULT 0, toZ REAL DEFAULT 0,
  assignedUser TEXT DEFAULT '', description TEXT DEFAULT '', notes TEXT DEFAULT '',
  progress INTEGER DEFAULT 0, startTime TEXT DEFAULT '', endTime TEXT DEFAULT '',
  estimatedDuration REAL DEFAULT 0,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP, updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS congestion_records (
  id TEXT PRIMARY KEY, location TEXT DEFAULT '', level TEXT DEFAULT 'low',
  score REAL DEFAULT 0, waitingShips INTEGER DEFAULT 0, activeCranes INTEGER DEFAULT 0,
  pendingOperations INTEGER DEFAULT 0, stackedContainers INTEGER DEFAULT 0,
  averageWaitTime REAL DEFAULT 0, prediction TEXT DEFAULT '', suggestions TEXT DEFAULT '',
  timestamp TEXT DEFAULT '', createdAt TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS user_sessions (
  id TEXT PRIMARY KEY, sessionId TEXT NOT NULL, userId TEXT NOT NULL,
  userName TEXT NOT NULL, role TEXT DEFAULT 'viewer', currentView TEXT DEFAULT '',
  cursorX REAL DEFAULT 0, cursorY REAL DEFAULT 0, cursorZ REAL DEFAULT 0,
  color TEXT DEFAULT '', lastAction TEXT DEFAULT '', selectedObject TEXT DEFAULT '',
  connectedAt TEXT DEFAULT '', lastHeartbeat TEXT DEFAULT '',
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP, updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
);
`);

  function insert(table: string, data: any) {
    const keys = Object.keys(data);
    const values = Object.values(data).map(v => {
      if (typeof v === 'string') return `'${v.replace(/'/g, "''")}'`;
      if (v === null || v === undefined) return 'NULL';
      return v;
    });
    const sql = `INSERT INTO ${table} (${keys.join(',')}) VALUES (${values.join(',')})`;
    db.run(sql);
  }

  const shipNames = [
    { name: '远洋之星号', imo: 'IMO9786543', flag: '中国', agent: '中远海运' },
    { name: '东方明珠号', imo: 'IMO9654321', flag: '中国', agent: '招商轮船' },
    { name: '太平洋先锋', imo: 'IMO9123456', flag: '巴拿马', agent: '马士基' },
    { name: '海风号', imo: 'IMO9234567', flag: '新加坡', agent: '达飞海运' },
    { name: '蓝鲸号', imo: 'IMO9345678', flag: '中国', agent: '中远海运' },
    { name: '北极光号', imo: 'IMO9456789', flag: '利比里亚', agent: '地中海航运' },
  ];

  const ships: any[] = [];
  const statuses = ['docked', 'loading', 'unloading', 'approaching', 'anchored', 'anchored'];
  for (let i = 0; i < shipNames.length; i++) {
    const ship = {
      id: uuidv4(),
      name: shipNames[i].name,
      imoNumber: shipNames[i].imo,
      length: 200 + Math.floor(Math.random() * 150),
      capacity: 3000 + Math.floor(Math.random() * 7000),
      containersOnBoard: Math.floor(Math.random() * 4000),
      x: i < 3 ? -80 + i * 40 : 80 + (i - 3) * 30,
      y: 0,
      z: i < 3 ? -150 : -60 + (i - 3) * 20,
      rotation: i < 3 ? 0 : 3.14159,
      status: statuses[i],
      targetBerth: i % 4,
      speed: i === 3 ? 2 : 0,
      flag: shipNames[i].flag,
      agent: shipNames[i].agent,
      eta: '2026-06-10 14:30',
      etd: '2026-06-11 08:00',
      destination: i < 3 ? '上海港' : '新加坡港',
    };
    insert('ships', ship);
    ships.push(ship);
  }
  console.log(`[Init] Created ${ships.length} ships`);

  const craneConfigs = [
    { name: '岸桥Q1', type: 'quay', x: -80, z: -120 },
    { name: '岸桥Q2', type: 'quay', x: -40, z: -120 },
    { name: '岸桥Q3', type: 'quay', x: 0, z: -120 },
    { name: '岸桥Q4', type: 'quay', x: 40, z: -120 },
    { name: '场桥Y1', type: 'yard', x: -60, z: 30 },
    { name: '场桥Y2', type: 'yard', x: 0, z: 30 },
    { name: '场桥Y3', type: 'yard', x: 60, z: 30 },
    { name: '轮胎吊R1', type: 'rubber', x: -80, z: 80 },
    { name: '轮胎吊R2', type: 'rubber', x: 80, z: 80 },
  ];

  const cranes: any[] = [];
  const operators = ['张工', '李工', '王工', '赵工'];
  for (let i = 0; i < craneConfigs.length; i++) {
    const cfg = craneConfigs[i];
    const crane = {
      id: uuidv4(),
      name: cfg.name,
      type: cfg.type,
      status: cfg.type === 'quay' ? (Math.random() > 0.3 ? 'loading' : 'idle') : 'idle',
      x: cfg.x, y: 0, z: cfg.z,
      rotation: 0,
      trolleyX: cfg.x,
      liftHeight: 15,
      efficiency: 85 + Math.floor(Math.random() * 15),
      totalMoves: Math.floor(Math.random() * 5000),
      operatorName: operators[Math.floor(Math.random() * 4)],
      lastMaintenance: '2026-06-01',
    };
    insert('cranes', crane);
    cranes.push(crane);
  }
  console.log(`[Init] Created ${cranes.length} cranes`);

  const carriers = ['中远海运', '马士基', '地中海', '达飞', '赫伯罗特', '东方海外'];
  const contents = ['电子产品', '服装纺织', '机械设备', '化工原料', '食品饮料', '家具家居', '汽车配件', '日用百货'];
  const sizes = ['20ft', '40ft', '40hc'];
  const ports = ['上海', '宁波', '深圳', '青岛', '广州', '洛杉矶', '鹿特丹', '新加坡', '迪拜', '汉堡'];

  let containerCount = 0;
  outer: for (let yard = 1; yard <= 3; yard++) {
    for (let bay = 1; bay <= 6; bay++) {
      for (let row = 1; row <= 4; row++) {
        for (let tier = 1; tier <= Math.min(3, row); tier++) {
          if (Math.random() < 0.3 && containerCount > 100) continue;
          const code = `CONT${String(100000 + containerCount).padStart(6, '0')}`;
          const size = sizes[Math.floor(Math.random() * 3)];
          const container = {
            id: uuidv4(),
            code,
            size,
            content: contents[Math.floor(Math.random() * contents.length)],
            weight: 2 + Math.floor(Math.random() * 25),
            status: 'stacked',
            x: -60 + (yard - 1) * 60 + (bay - 1) * 8,
            y: (tier - 1) * 3,
            z: -20 + (row - 1) * 6,
            stackYard: `堆场${yard}`,
            bay, row, tier,
            fromPort: ports[Math.floor(Math.random() * 5)],
            toPort: ports[5 + Math.floor(Math.random() * 5)],
            carrier: carriers[Math.floor(Math.random() * carriers.length)],
            owner: carriers[Math.floor(Math.random() * carriers.length)],
            customsStatus: Math.random() > 0.2 ? '已放行' : '待查验',
          };
          insert('containers', container);
          containerCount++;
          if (containerCount >= 150) break outer;
        }
      }
    }
  }
  console.log(`[Init] Created ${containerCount} containers`);

  const opTypes: any = [
    { name: '装船作业', type: 'load' },
    { name: '卸船作业', type: 'unload' },
    { name: '移箱作业', type: 'move' },
    { name: '船舶靠泊', type: 'dock' },
    { name: '查验作业', type: 'inspect' },
  ];
  const opStatuses = ['in_progress', 'in_progress', 'in_progress', 'pending', 'pending', 'pending', 'pending', 'pending', 'completed', 'completed', 'completed', 'completed'];
  const priorities = ['low', 'medium', 'high', 'urgent'];
  const users = ['调度员A', '调度员B', '调度员C'];
  const allContainers = db.exec('SELECT id FROM containers')[0].values || [];
  const allShips = db.exec('SELECT id FROM ships')[0].values || [];
  const allCranes = db.exec('SELECT id FROM cranes')[0].values || [];

  for (let i = 0; i < 12; i++) {
    const opType = opTypes[i % opTypes.length];
    const containerId = allContainers[i % allContainers.length][0];
    const shipId = allShips[i % allShips.length][0];
    const craneId = allCranes[i % allCranes.length][0];
    const status = opStatuses[i];
    const operation = {
      id: uuidv4(),
      name: `${opType.name}-${String(i + 1).padStart(3, '0')}`,
      type: opType.type,
      status,
      priority: priorities[i % 4],
      targetType: opType.type === 'dock' ? 'ship' : 'container',
      targetId: opType.type === 'dock' ? shipId : containerId,
      craneId,
      shipId,
      containerId,
      fromX: -60 + (i % 5) * 20,
      fromY: 0,
      fromZ: -100 + (i % 3) * 10,
      toX: -40 + (i % 4) * 20,
      toY: 0,
      toZ: 50 + (i % 3) * 10,
      assignedUser: users[i % 3],
      description: `${opType.name}任务`,
      progress: status === 'completed' ? 100 : status === 'in_progress' ? 25 + i * 15 : 0,
      estimatedDuration: 30 + Math.floor(Math.random() * 120),
      startTime: status !== 'pending' ? '2026-06-10 09:00' : '',
      endTime: status === 'completed' ? '2026-06-10 11:30' : '',
    };
    insert('operations', operation);
  }
  console.log('[Init] Created 12 operations');

  const dataArr = db.export();
  const buf = Buffer.from(dataArr);
  fs.writeFileSync(dbPath, buf);
  db.close();

  console.log('[Init] Data initialization completed successfully!');
}

initData().catch(err => {
  console.error(err);
  process.exit(1);
});
