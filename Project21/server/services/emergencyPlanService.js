const dbModule = require('../database/db');
const { v4: uuidv4 } = require('uuid');
const sseManager = require('./sseManager');

const emergencyPlanTemplates = {
  gas_leak: {
    title: '燃气泄漏应急处置方案',
    steps: [
      '立即启动应急响应机制，通知相关部门人员',
      '关闭事故管段上下游阀门，切断气源',
      '设置警戒线，疏散周边人员至安全区域',
      '开启通风系统，降低可燃气体浓度',
      '使用可燃气体检测仪持续监测浓度变化',
      '组织专业抢修人员穿戴防护装备进行堵漏作业',
      '修复完成后进行气密性试验',
      '确认安全后恢复正常供气'
    ],
    personnel: [
      '应急指挥组组长 1名',
      '现场处置组 3名（含燃气专业人员）',
      '安全监测组 2名',
      '医疗救护组 2名',
      '后勤保障组 2名'
    ],
    equipment: [
      '可燃气体检测仪 2台',
      '空气呼吸器 4套',
      '防爆工具套装 2套',
      '通风机 2台',
      '堵漏器材 1套',
      '警戒带、警示标志 若干',
      '急救箱 2个'
    ],
    estimatedDuration: 180
  },
  settlement_warning: {
    title: '结构沉降应急处置方案',
    steps: [
      '立即启动结构安全应急响应',
      '加密沉降监测频率，实时掌握沉降变化',
      '组织结构专家进行安全评估',
      '设置危险区域警戒，禁止人员进入',
      '分析沉降原因，制定加固方案',
      '实施临时支撑加固措施',
      '持续监测沉降趋势，评估加固效果',
      '制定长期修复方案并组织实施'
    ],
    personnel: [
      '应急指挥组组长 1名',
      '结构专家组 3名',
      '监测组 2名',
      '现场施工组 5名',
      '安全监督员 2名'
    ],
    equipment: [
      '全站仪 2台',
      '水准仪 2台',
      '静力水准仪 4套',
      '支撑加固器材 若干',
      '应变计、应力计 若干',
      '警戒带、警示标志 若干'
    ],
    estimatedDuration: 240
  },
  water_leak: {
    title: '供水管线泄漏应急处置方案',
    steps: [
      '立即启动供水管网应急响应',
      '关闭事故管段上下游阀门，控制泄漏',
      '启动应急供水方案，保障重要用户用水',
      '组织抢修队伍进行现场勘察',
      '开挖作业面，查找泄漏点',
      '实施管道修复或更换作业',
      '修复完成后进行压力试验',
      '冲洗消毒后恢复供水'
    ],
    personnel: [
      '应急指挥组组长 1名',
      '管网调度组 2名',
      '现场抢修组 6名',
      '水质监测组 2名',
      '客户服务组 3名'
    ],
    equipment: [
      '管道探测仪 1台',
      '挖掘机 1台',
      '抽水设备 2套',
      '焊接设备 2套',
      '管道修复器材 1套',
      '水质检测设备 1套'
    ],
    estimatedDuration: 150
  },
  power_failure: {
    title: '电力故障应急处置方案',
    steps: [
      '立即启动电力应急响应',
      '断开故障段电源，防止事故扩大',
      '启动备用电源，保障重要负荷供电',
      '组织电力专业人员进行故障排查',
      '制定修复方案并组织实施',
      '修复完成后进行绝缘测试',
      '逐步恢复供电',
      '分析故障原因，制定预防措施'
    ],
    personnel: [
      '应急指挥组组长 1名',
      '电力调度组 2名',
      '现场抢修组 4名',
      '安全监督员 2名',
      '测试检验组 2名'
    ],
    equipment: [
      '绝缘电阻测试仪 2台',
      '电缆故障检测仪 1台',
      '应急发电车 1辆',
      '高空作业车 1辆',
      '电力抢修工具 2套',
      '安全防护用品 若干'
    ],
    estimatedDuration: 120
  },
  communication_failure: {
    title: '通信故障应急处置方案',
    steps: [
      '立即启动通信应急响应',
      '启用备用通信链路，保障关键业务',
      '组织通信技术人员进行故障定位',
      '排查光缆、设备故障原因',
      '实施光纤熔接或设备更换',
      '测试通信链路质量',
      '恢复正常通信服务',
      '分析故障原因，优化网络架构'
    ],
    personnel: [
      '应急指挥组组长 1名',
      '网络调度组 2名',
      '现场抢修组 3名',
      '测试验收组 2名'
    ],
    equipment: [
      'OTDR光时域反射仪 1台',
      '光纤熔接机 2台',
      '通信测试仪表 2套',
      '备用光缆 若干',
      '抢修工具 2套'
    ],
    estimatedDuration: 90
  }
};

function generateEmergencyPlan(alarmId) {
  const alarm = dbModule.get('SELECT * FROM alarms WHERE id = ?', [alarmId]);

  if (!alarm) {
    return null;
  }

  const existingPlan = dbModule.get('SELECT * FROM emergency_plans WHERE alarm_id = ?', [alarmId]);
  if (existingPlan) {
    return existingPlan;
  }

  const template = emergencyPlanTemplates[alarm.type] || emergencyPlanTemplates.gas_leak;
  const planId = uuidv4();

  const description = `针对告警"${alarm.title}"（位置：${alarm.location || '未知位置'}）的应急处置方案。
告警级别：${getLevelText(alarm.level)}
告警详情：${alarm.description || '无详细描述'}
预计处置时间：约${template.estimatedDuration}分钟`;

  dbModule.run(`
    INSERT INTO emergency_plans (
      id, alarm_id, title, description, steps,
      personnel, equipment, estimated_duration, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    planId,
    alarmId,
    template.title,
    description,
    JSON.stringify(template.steps),
    JSON.stringify(template.personnel),
    JSON.stringify(template.equipment),
    template.estimatedDuration,
    'generated'
  ]);

  const plan = dbModule.get('SELECT * FROM emergency_plans WHERE id = ?', [planId]);

  sseManager.broadcast('emergency_plan_generated', plan);

  return plan;
}

function getLevelText(level) {
  const levels = {
    critical: '严重',
    warning: '警告',
    info: '一般'
  };
  return levels[level] || level;
}

function getPlan(planId) {
  return dbModule.get('SELECT * FROM emergency_plans WHERE id = ?', [planId]);
}

function getPlansByAlarm(alarmId) {
  return dbModule.all('SELECT * FROM emergency_plans WHERE alarm_id = ? ORDER BY created_at DESC', [alarmId]);
}

function getAllPlans(limit = 50) {
  return dbModule.all('SELECT * FROM emergency_plans ORDER BY created_at DESC LIMIT ?', [limit]);
}

function updatePlanStatus(planId, status) {
  dbModule.run('UPDATE emergency_plans SET status = ? WHERE id = ?', [status, planId]);
  return getPlan(planId);
}

module.exports = {
  generateEmergencyPlan,
  getPlan,
  getPlansByAlarm,
  getAllPlans,
  updatePlanStatus,
  emergencyPlanTemplates
};
