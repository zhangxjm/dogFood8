const dbModule = require('./db');
const { v4: uuidv4 } = require('uuid');

async function initDatabase() {
  await dbModule.initDb();

  dbModule.exec(`
    CREATE TABLE IF NOT EXISTS pipelines (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      name TEXT NOT NULL,
      status TEXT DEFAULT 'normal',
      length REAL,
      depth REAL,
      diameter REAL,
      start_point TEXT,
      end_point TEXT,
      coordinates TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sensors (
      id TEXT PRIMARY KEY,
      pipeline_id TEXT,
      type TEXT NOT NULL,
      name TEXT NOT NULL,
      location TEXT,
      latitude REAL,
      longitude REAL,
      status TEXT DEFAULT 'online',
      last_reading REAL,
      last_reading_time TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sensor_readings (
      id TEXT PRIMARY KEY,
      sensor_id TEXT NOT NULL,
      value REAL NOT NULL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS alarms (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      level TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      pipeline_id TEXT,
      sensor_id TEXT,
      location TEXT,
      latitude REAL,
      longitude REAL,
      status TEXT DEFAULT 'active',
      acknowledged_at DATETIME,
      resolved_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS settlement_points (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      location TEXT,
      latitude REAL,
      longitude REAL,
      baseline REAL,
      current_value REAL,
      trend TEXT DEFAULT 'stable',
      last_updated DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS inspection_robots (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      status TEXT DEFAULT 'idle',
      battery INTEGER DEFAULT 100,
      current_location TEXT,
      latitude REAL,
      longitude REAL,
      current_task TEXT,
      speed REAL DEFAULT 0,
      last_update DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS robot_paths (
      id TEXT PRIMARY KEY,
      robot_id TEXT NOT NULL,
      name TEXT NOT NULL,
      start_point TEXT,
      end_point TEXT,
      waypoints TEXT,
      distance REAL,
      estimated_time INTEGER,
      status TEXT DEFAULT 'planned',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS emergency_plans (
      id TEXT PRIMARY KEY,
      alarm_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      steps TEXT,
      personnel TEXT,
      equipment TEXT,
      estimated_duration INTEGER,
      status TEXT DEFAULT 'generated',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS system_logs (
      id TEXT PRIMARY KEY,
      level TEXT NOT NULL,
      module TEXT,
      message TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  console.log('Database tables created');

  const pipelineCount = dbModule.get('SELECT COUNT(*) as count FROM pipelines').count;
  if (pipelineCount === 0) {
    seedData();
    dbModule.forceSaveDb();
  } else {
    console.log('Data already exists, skipping initialization');
  }

  console.log('Database initialization completed');
}

function seedData() {
  console.log('Seeding initial data...');

  const pipelines = [
    {
      id: uuidv4(),
      type: 'gas',
      name: '燃气管线A段',
      status: 'normal',
      length: 2500,
      depth: 8.5,
      diameter: 0.8,
      start_point: JSON.stringify([116.397, 39.908]),
      end_point: JSON.stringify([116.410, 39.920]),
      coordinates: JSON.stringify([
        [116.397, 39.908],
        [116.400, 39.910],
        [116.403, 39.913],
        [116.406, 39.916],
        [116.410, 39.920]
      ])
    },
    {
      id: uuidv4(),
      type: 'water',
      name: '供水管线B段',
      status: 'normal',
      length: 3200,
      depth: 6.0,
      diameter: 1.2,
      start_point: JSON.stringify([116.390, 39.915]),
      end_point: JSON.stringify([116.415, 39.915]),
      coordinates: JSON.stringify([
        [116.390, 39.915],
        [116.395, 39.914],
        [116.400, 39.915],
        [116.405, 39.916],
        [116.410, 39.915],
        [116.415, 39.915]
      ])
    },
    {
      id: uuidv4(),
      type: 'communication',
      name: '通信管线C段',
      status: 'normal',
      length: 1800,
      depth: 5.5,
      diameter: 0.5,
      start_point: JSON.stringify([116.395, 39.900]),
      end_point: JSON.stringify([116.408, 39.925]),
      coordinates: JSON.stringify([
        [116.395, 39.900],
        [116.398, 39.905],
        [116.400, 39.910],
        [116.402, 39.915],
        [116.405, 39.920],
        [116.408, 39.925]
      ])
    },
    {
      id: uuidv4(),
      type: 'gas',
      name: '燃气管线D段',
      status: 'normal',
      length: 1500,
      depth: 9.0,
      diameter: 0.6,
      start_point: JSON.stringify([116.400, 39.895]),
      end_point: JSON.stringify([116.415, 39.905]),
      coordinates: JSON.stringify([
        [116.400, 39.895],
        [116.405, 39.898],
        [116.410, 39.900],
        [116.415, 39.905]
      ])
    },
    {
      id: uuidv4(),
      type: 'power',
      name: '电力管线E段',
      status: 'normal',
      length: 2800,
      depth: 7.0,
      diameter: 1.0,
      start_point: JSON.stringify([116.385, 39.905]),
      end_point: JSON.stringify([116.420, 39.922]),
      coordinates: JSON.stringify([
        [116.385, 39.905],
        [116.392, 39.908],
        [116.400, 39.912],
        [116.408, 39.915],
        [116.415, 39.918],
        [116.420, 39.922]
      ])
    }
  ];

  for (const pipeline of pipelines) {
    dbModule.run(`
      INSERT INTO pipelines (id, type, name, status, length, depth, diameter, start_point, end_point, coordinates)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      pipeline.id,
      pipeline.type,
      pipeline.name,
      pipeline.status,
      pipeline.length,
      pipeline.depth,
      pipeline.diameter,
      pipeline.start_point,
      pipeline.end_point,
      pipeline.coordinates
    ]);
  }
  console.log(`Inserted ${pipelines.length} pipelines`);

  const sensorTypes = {
    gas: ['methane', 'carbon_monoxide', 'hydrogen_sulfide', 'pressure', 'temperature'],
    water: ['flow_rate', 'pressure', 'water_leak', 'quality_ph', 'temperature'],
    communication: ['signal_strength', 'temperature', 'humidity', 'fiber_loss'],
    power: ['voltage', 'current', 'temperature', 'power_factor']
  };

  const sensors = [];
  for (const pipeline of pipelines) {
    const types = sensorTypes[pipeline.type] || ['temperature', 'pressure'];
    const coords = JSON.parse(pipeline.coordinates);
    const numSensors = Math.min(5, coords.length);

    for (let i = 0; i < numSensors; i++) {
      const sensorType = types[i % types.length];
      const coordIndex = Math.floor(i * coords.length / numSensors);
      sensors.push({
        id: uuidv4(),
        pipeline_id: pipeline.id,
        type: sensorType,
        name: `${pipeline.name}-${sensorType}-${i + 1}号`,
        location: `${pipeline.name} 第${i + 1}监测点`,
        latitude: coords[coordIndex][1] + (Math.random() - 0.5) * 0.001,
        longitude: coords[coordIndex][0] + (Math.random() - 0.5) * 0.001,
        status: 'online',
        last_reading: getInitialReading(sensorType),
        last_reading_time: new Date().toISOString()
      });
    }
  }

  for (const sensor of sensors) {
    dbModule.run(`
      INSERT INTO sensors (id, pipeline_id, type, name, location, latitude, longitude, status, last_reading, last_reading_time)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      sensor.id,
      sensor.pipeline_id,
      sensor.type,
      sensor.name,
      sensor.location,
      sensor.latitude,
      sensor.longitude,
      sensor.status,
      sensor.last_reading,
      sensor.last_reading_time
    ]);
  }
  console.log(`Inserted ${sensors.length} sensors`);

  const settlementPoints = [
    { id: uuidv4(), name: '沉降监测点SJ-001', location: '东城区管廊一号井', latitude: 39.908, longitude: 116.397, baseline: 0, current_value: 12.5, trend: 'stable' },
    { id: uuidv4(), name: '沉降监测点SJ-002', location: '东城区管廊二号井', latitude: 39.912, longitude: 116.402, baseline: 0, current_value: 8.3, trend: 'stable' },
    { id: uuidv4(), name: '沉降监测点SJ-003', location: '东城区管廊三号井', latitude: 39.916, longitude: 116.406, baseline: 0, current_value: 15.7, trend: 'rising' },
    { id: uuidv4(), name: '沉降监测点SJ-004', location: '西城区管廊一号井', latitude: 39.915, longitude: 116.392, baseline: 0, current_value: 22.1, trend: 'rising' },
    { id: uuidv4(), name: '沉降监测点SJ-005', location: '西城区管廊二号井', latitude: 39.908, longitude: 116.408, baseline: 0, current_value: 5.6, trend: 'stable' },
    { id: uuidv4(), name: '沉降监测点SJ-006', location: '朝阳区管廊一号井', latitude: 39.920, longitude: 116.412, baseline: 0, current_value: 18.9, trend: 'falling' }
  ];

  for (const point of settlementPoints) {
    dbModule.run(`
      INSERT INTO settlement_points (id, name, location, latitude, longitude, baseline, current_value, trend)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      point.id,
      point.name,
      point.location,
      point.latitude,
      point.longitude,
      point.baseline,
      point.current_value,
      point.trend
    ]);
  }
  console.log(`Inserted ${settlementPoints.length} settlement points`);

  const robots = [
    { id: uuidv4(), name: '巡检机器人R-001', status: 'idle', battery: 95, current_location: '管廊起点站', latitude: 39.908, longitude: 116.397, current_task: null, speed: 0 },
    { id: uuidv4(), name: '巡检机器人R-002', status: 'inspecting', battery: 78, current_location: '中段监测点', latitude: 39.913, longitude: 116.403, current_task: '日常巡检', speed: 1.2 },
    { id: uuidv4(), name: '巡检机器人R-003', status: 'charging', battery: 45, current_location: '充电基站', latitude: 39.920, longitude: 116.410, current_task: null, speed: 0 }
  ];

  for (const robot of robots) {
    dbModule.run(`
      INSERT INTO inspection_robots (id, name, status, battery, current_location, latitude, longitude, current_task, speed)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      robot.id,
      robot.name,
      robot.status,
      robot.battery,
      robot.current_location,
      robot.latitude,
      robot.longitude,
      robot.current_task,
      robot.speed
    ]);
  }
  console.log(`Inserted ${robots.length} robots`);

  const alarms = [
    {
      id: uuidv4(),
      type: 'gas_leak',
      level: 'critical',
      title: '燃气泄漏警报',
      description: '燃气管线A段检测到甲烷浓度超标，疑似发生泄漏',
      pipeline_id: pipelines[0].id,
      sensor_id: sensors[0].id,
      location: '燃气管线A段 2号监测点',
      latitude: 39.910,
      longitude: 116.400,
      status: 'active'
    },
    {
      id: uuidv4(),
      type: 'settlement_warning',
      level: 'warning',
      title: '结构沉降预警',
      description: '沉降监测点SJ-004沉降值持续上升，已接近预警阈值',
      pipeline_id: pipelines[1].id,
      sensor_id: null,
      location: '西城区管廊一号井',
      latitude: 39.915,
      longitude: 116.392,
      status: 'active'
    }
  ];

  for (const alarm of alarms) {
    dbModule.run(`
      INSERT INTO alarms (id, type, level, title, description, pipeline_id, sensor_id, location, latitude, longitude, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      alarm.id,
      alarm.type,
      alarm.level,
      alarm.title,
      alarm.description,
      alarm.pipeline_id,
      alarm.sensor_id,
      alarm.location,
      alarm.latitude,
      alarm.longitude,
      alarm.status
    ]);
  }
  console.log(`Inserted ${alarms.length} alarms`);

  console.log('Data seeding completed');
}

function getInitialReading(type) {
  const ranges = {
    methane: [0.1, 0.5],
    carbon_monoxide: [5, 15],
    hydrogen_sulfide: [1, 5],
    pressure: [0.3, 0.8],
    temperature: [15, 25],
    flow_rate: [100, 300],
    water_leak: [0, 0.1],
    quality_ph: [6.5, 7.5],
    signal_strength: [-40, -20],
    humidity: [40, 60],
    fiber_loss: [0.1, 0.5],
    voltage: [220, 230],
    current: [50, 100],
    power_factor: [0.9, 0.98]
  };
  const range = ranges[type] || [0, 100];
  return range[0] + Math.random() * (range[1] - range[0]);
}

if (require.main === module) {
  initDatabase().then(() => {
    console.log('Database initialization script completed');
    process.exit(0);
  }).catch(err => {
    console.error('Database initialization failed:', err);
    process.exit(1);
  });
}

module.exports = { initDatabase };
