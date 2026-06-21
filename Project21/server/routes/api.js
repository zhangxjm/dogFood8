const Router = require('koa-router');
const dbModule = require('../database/db');
const sseManager = require('../services/sseManager');
const { v4: uuidv4 } = require('uuid');

const router = new Router({ prefix: '/api' });

router.get('/pipelines', async (ctx) => {
  const pipelines = dbModule.all('SELECT * FROM pipelines');
  ctx.body = { success: true, data: pipelines };
});

router.get('/pipelines/:id', async (ctx) => {
  const pipeline = dbModule.get('SELECT * FROM pipelines WHERE id = ?', [ctx.params.id]);
  if (!pipeline) {
    ctx.status = 404;
    ctx.body = { success: false, message: '管线不存在' };
    return;
  }
  ctx.body = { success: true, data: pipeline };
});

router.get('/sensors', async (ctx) => {
  const { pipeline_id, type } = ctx.query;
  let query = 'SELECT * FROM sensors WHERE 1=1';
  const params = [];

  if (pipeline_id) {
    query += ' AND pipeline_id = ?';
    params.push(pipeline_id);
  }
  if (type) {
    query += ' AND type = ?';
    params.push(type);
  }

  const sensors = dbModule.all(query, params);
  ctx.body = { success: true, data: sensors };
});

router.get('/sensors/:id', async (ctx) => {
  const sensor = dbModule.get('SELECT * FROM sensors WHERE id = ?', [ctx.params.id]);
  if (!sensor) {
    ctx.status = 404;
    ctx.body = { success: false, message: '传感器不存在' };
    return;
  }
  ctx.body = { success: true, data: sensor };
});

router.get('/sensors/:id/readings', async (ctx) => {
  const { limit = 100 } = ctx.query;
  const readings = dbModule.all(`
    SELECT * FROM sensor_readings
    WHERE sensor_id = ?
    ORDER BY timestamp DESC
    LIMIT ?
  `, [ctx.params.id, parseInt(limit)]);

  ctx.body = { success: true, data: readings.reverse() };
});

router.get('/alarms', async (ctx) => {
  const { status, level, type, limit = 50 } = ctx.query;
  let query = 'SELECT * FROM alarms WHERE 1=1';
  const params = [];

  if (status) {
    query += ' AND status = ?';
    params.push(status);
  }
  if (level) {
    query += ' AND level = ?';
    params.push(level);
  }
  if (type) {
    query += ' AND type = ?';
    params.push(type);
  }

  query += ' ORDER BY created_at DESC LIMIT ?';
  params.push(parseInt(limit));

  const alarms = dbModule.all(query, params);
  ctx.body = { success: true, data: alarms };
});

router.get('/alarms/:id', async (ctx) => {
  const alarm = dbModule.get('SELECT * FROM alarms WHERE id = ?', [ctx.params.id]);
  if (!alarm) {
    ctx.status = 404;
    ctx.body = { success: false, message: '告警不存在' };
    return;
  }
  ctx.body = { success: true, data: alarm };
});

router.post('/alarms/:id/acknowledge', async (ctx) => {
  const alarm = dbModule.get('SELECT * FROM alarms WHERE id = ?', [ctx.params.id]);
  if (!alarm) {
    ctx.status = 404;
    ctx.body = { success: false, message: '告警不存在' };
    return;
  }

  const now = new Date().toISOString();
  dbModule.run('UPDATE alarms SET status = ?, acknowledged_at = ? WHERE id = ?',
    ['acknowledged', now, ctx.params.id]);

  const updatedAlarm = dbModule.get('SELECT * FROM alarms WHERE id = ?', [ctx.params.id]);

  sseManager.broadcast('alarm_updated', updatedAlarm);

  ctx.body = { success: true, data: updatedAlarm };
});

router.post('/alarms/:id/resolve', async (ctx) => {
  const alarm = dbModule.get('SELECT * FROM alarms WHERE id = ?', [ctx.params.id]);
  if (!alarm) {
    ctx.status = 404;
    ctx.body = { success: false, message: '告警不存在' };
    return;
  }

  const now = new Date().toISOString();
  dbModule.run('UPDATE alarms SET status = ?, resolved_at = ? WHERE id = ?',
    ['resolved', now, ctx.params.id]);

  const updatedAlarm = dbModule.get('SELECT * FROM alarms WHERE id = ?', [ctx.params.id]);

  sseManager.broadcast('alarm_updated', updatedAlarm);

  ctx.body = { success: true, data: updatedAlarm };
});

router.get('/settlement-points', async (ctx) => {
  const points = dbModule.all('SELECT * FROM settlement_points');
  ctx.body = { success: true, data: points };
});

router.get('/robots', async (ctx) => {
  const robots = dbModule.all('SELECT * FROM inspection_robots');
  ctx.body = { success: true, data: robots };
});

router.get('/robots/:id', async (ctx) => {
  const robot = dbModule.get('SELECT * FROM inspection_robots WHERE id = ?', [ctx.params.id]);
  if (!robot) {
    ctx.status = 404;
    ctx.body = { success: false, message: '机器人不存在' };
    return;
  }
  ctx.body = { success: true, data: robot };
});

router.get('/robot-paths', async (ctx) => {
  const { robot_id } = ctx.query;
  let query = 'SELECT * FROM robot_paths';
  const params = [];

  if (robot_id) {
    query += ' WHERE robot_id = ?';
    params.push(robot_id);
  }

  query += ' ORDER BY created_at DESC';

  const paths = dbModule.all(query, params);
  ctx.body = { success: true, data: paths };
});

router.post('/robot-paths/plan', async (ctx) => {
  const { robot_id, name, start_point, end_point, waypoints } = ctx.request.body;

  if (!robot_id || !start_point || !end_point) {
    ctx.status = 400;
    ctx.body = { success: false, message: '缺少必要参数' };
    return;
  }

  const robot = dbModule.get('SELECT * FROM inspection_robots WHERE id = ?', [robot_id]);
  if (!robot) {
    ctx.status = 404;
    ctx.body = { success: false, message: '机器人不存在' };
    return;
  }

  const pathId = uuidv4();
  const start = JSON.parse(start_point);
  const end = JSON.parse(end_point);
  const waypointList = waypoints ? JSON.parse(waypoints) : [];

  const distance = calculateDistance(start, end, waypointList);
  const estimatedTime = Math.ceil(distance / 1.2);

  dbModule.run(`
    INSERT INTO robot_paths (id, robot_id, name, start_point, end_point, waypoints, distance, estimated_time, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    pathId,
    robot_id,
    name || `巡检路径_${new Date().toLocaleDateString()}`,
    start_point,
    end_point,
    waypoints || JSON.stringify([]),
    distance,
    estimatedTime,
    'planned'
  ]);

  const path = dbModule.get('SELECT * FROM robot_paths WHERE id = ?', [pathId]);
  ctx.body = { success: true, data: path };
});

function calculateDistance(start, end, waypoints) {
  let total = 0;
  let prev = start;

  for (const wp of waypoints) {
    total += haversineDistance(prev[0], prev[1], wp[0], wp[1]);
    prev = wp;
  }

  total += haversineDistance(prev[0], prev[1], end[0], end[1]);
  return total;
}

function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

module.exports = router;
