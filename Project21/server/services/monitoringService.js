const dbModule = require('../database/db');
const { v4: uuidv4 } = require('uuid');
const sseManager = require('./sseManager');
const pusherService = require('./pusherService');
const config = require('../config/config');

class MonitoringService {
  constructor() {
    this.isRunning = false;
    this.interval = null;
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.interval = setInterval(() => {
      this.updateSensorData();
    }, config.monitoring.dataUpdateInterval);
    console.log('Monitoring service started');
  }

  stop() {
    this.isRunning = false;
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
    console.log('Monitoring service stopped');
  }

  updateSensorData() {
    const sensors = dbModule.all("SELECT * FROM sensors WHERE status = ?", ['online']);
    const now = new Date().toISOString();

    const updatedSensors = [];

    for (const sensor of sensors) {
      const newValue = this._generateReading(sensor);

      dbModule.run(`
        UPDATE sensors
        SET last_reading = ?, last_reading_time = ?
        WHERE id = ?
      `, [newValue, now, sensor.id]);

      dbModule.run(`
        INSERT INTO sensor_readings (id, sensor_id, value, timestamp)
        VALUES (?, ?, ?, ?)
      `, [uuidv4(), sensor.id, newValue, now]);

      updatedSensors.push({
        ...sensor,
        last_reading: newValue,
        last_reading_time: now
      });
    }

    this._updateSettlementPoints(now);
    this._updateRobots(now);

    const data = {
      timestamp: now,
      sensors: updatedSensors
    };

    sseManager.broadcast('sensor_update', data);
    pusherService.trigger('monitoring', 'sensor_update', data);

    this._checkAlarms(updatedSensors, now);
  }

  _generateReading(sensor) {
    const base = sensor.last_reading || 50;
    const type = sensor.type;

    let variation;
    switch (type) {
      case 'methane':
        variation = (Math.random() - 0.5) * 0.1;
        break;
      case 'carbon_monoxide':
        variation = (Math.random() - 0.5) * 3;
        break;
      case 'hydrogen_sulfide':
        variation = (Math.random() - 0.5) * 1;
        break;
      case 'pressure':
        variation = (Math.random() - 0.5) * 0.05;
        break;
      case 'temperature':
        variation = (Math.random() - 0.5) * 2;
        break;
      case 'flow_rate':
        variation = (Math.random() - 0.5) * 20;
        break;
      default:
        variation = (Math.random() - 0.5) * (base * 0.05);
    }

    let newValue = base + variation;

    if (Math.random() < 0.02) {
      newValue = base * (1.5 + Math.random());
    }

    return Math.max(0, newValue);
  }

  _updateSettlementPoints(now) {
    const points = dbModule.all('SELECT * FROM settlement_points');

    for (const point of points) {
      const change = (Math.random() - 0.5) * 2;
      point.current_value = Math.max(0, point.current_value + change);

      if (point.current_value > point.baseline + 30) {
        point.trend = 'rising';
      } else if (point.current_value < point.baseline - 10) {
        point.trend = 'falling';
      } else {
        point.trend = 'stable';
      }

      dbModule.run(`
        UPDATE settlement_points
        SET current_value = ?, trend = ?, last_updated = ?
        WHERE id = ?
      `, [point.current_value, point.trend, now, point.id]);
    }

    sseManager.broadcast('settlement_update', {
      timestamp: now,
      points: points
    });
  }

  _updateRobots(now) {
    const robots = dbModule.all("SELECT * FROM inspection_robots WHERE status = 'inspecting'");

    for (const robot of robots) {
      robot.latitude += (Math.random() - 0.5) * 0.0005;
      robot.longitude += (Math.random() - 0.5) * 0.0005;
      robot.speed = 1 + Math.random() * 0.5;
      robot.battery = Math.max(0, robot.battery - 0.1);

      dbModule.run(`
        UPDATE inspection_robots
        SET latitude = ?, longitude = ?, speed = ?, battery = ?, last_update = ?
        WHERE id = ?
      `, [robot.latitude, robot.longitude, robot.speed, robot.battery, now, robot.id]);
    }

    const allRobots = dbModule.all('SELECT * FROM inspection_robots');

    sseManager.broadcast('robot_update', {
      timestamp: now,
      robots: allRobots
    });
  }

  _checkAlarms(sensors, now) {
    const thresholds = config.gasThresholds;

    for (const sensor of sensors) {
      let alarmType = null;
      let alarmLevel = null;
      let threshold = null;

      if (sensor.type === 'methane' && sensor.last_reading > thresholds.methane) {
        alarmType = 'gas_leak';
        alarmLevel = sensor.last_reading > thresholds.methane * 2 ? 'critical' : 'warning';
        threshold = thresholds.methane;
      } else if (sensor.type === 'carbon_monoxide' && sensor.last_reading > thresholds.carbonMonoxide) {
        alarmType = 'gas_leak';
        alarmLevel = sensor.last_reading > thresholds.carbonMonoxide * 1.5 ? 'critical' : 'warning';
        threshold = thresholds.carbonMonoxide;
      } else if (sensor.type === 'hydrogen_sulfide' && sensor.last_reading > thresholds.hydrogenSulfide) {
        alarmType = 'gas_leak';
        alarmLevel = 'warning';
        threshold = thresholds.hydrogenSulfide;
      }

      if (alarmType) {
        const existingAlarm = dbModule.get(`
          SELECT * FROM alarms
          WHERE sensor_id = ? AND status = ? AND type = ?
        `, [sensor.id, 'active', alarmType]);

        if (!existingAlarm) {
          const alarmId = uuidv4();
          const title = sensor.type === 'methane' ? '甲烷浓度超标' :
                        sensor.type === 'carbon_monoxide' ? '一氧化碳浓度超标' :
                        '硫化氢浓度超标';

          dbModule.run(`
            INSERT INTO alarms (id, type, level, title, description, pipeline_id, sensor_id, location, latitude, longitude, status, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `, [
            alarmId,
            alarmType,
            alarmLevel,
            title,
            `传感器 ${sensor.name}检测到数值 ${sensor.last_reading.toFixed(2)} 超过阈值 ${threshold}`,
            sensor.pipeline_id,
            sensor.id,
            sensor.location,
            sensor.latitude,
            sensor.longitude,
            'active',
            now
          ]);

          const alarm = dbModule.get('SELECT * FROM alarms WHERE id = ?', [alarmId]);

          sseManager.broadcast('new_alarm', alarm);
          pusherService.trigger('alarms', 'new_alarm', alarm);
        }
      }
    }

    const settlementPoints = dbModule.all('SELECT * FROM settlement_points WHERE current_value > ?', [config.settlementThreshold]);

    for (const point of settlementPoints) {
      const existingAlarm = dbModule.get(`
        SELECT * FROM alarms
        WHERE type = ? AND location LIKE ? AND status = ?
      `, ['settlement_warning', `%${point.name}%`, 'active']);

      if (!existingAlarm) {
        const alarmId = uuidv4();
        const level = point.current_value > config.settlementThreshold * 1.5 ? 'critical' : 'warning';

        dbModule.run(`
          INSERT INTO alarms (id, type, level, title, description, location, latitude, longitude, status, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          alarmId,
          'settlement_warning',
          level,
          '结构沉降预警',
          `监测点 ${point.name} 沉降值达到 ${point.current_value.toFixed(1)}mm，超过预警阈值 ${config.settlementThreshold}mm`,
          point.location,
          point.latitude,
          point.longitude,
          'active',
          now
        ]);

        const alarm = dbModule.get('SELECT * FROM alarms WHERE id = ?', [alarmId]);

        sseManager.broadcast('new_alarm', alarm);
        pusherService.trigger('alarms', 'new_alarm', alarm);
      }
    }
  }
}

const monitoringService = new MonitoringService();

module.exports = monitoringService;
