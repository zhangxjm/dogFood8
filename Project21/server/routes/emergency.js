const Router = require('koa-router');
const emergencyPlanService = require('../services/emergencyPlanService');

const router = new Router({ prefix: '/api/emergency-plans' });

router.get('/', async (ctx) => {
  const { limit = 50, alarm_id } = ctx.query;

  let plans;
  if (alarm_id) {
    plans = emergencyPlanService.getPlansByAlarm(alarm_id);
  } else {
    plans = emergencyPlanService.getAllPlans(parseInt(limit));
  }

  ctx.body = { success: true, data: plans };
});

router.get('/:id', async (ctx) => {
  const plan = emergencyPlanService.getPlan(ctx.params.id);
  if (!plan) {
    ctx.status = 404;
    ctx.body = { success: false, message: '方案不存在' };
    return;
  }
  ctx.body = { success: true, data: plan };
});

router.post('/generate', async (ctx) => {
  const { alarm_id } = ctx.request.body;
  if (!alarm_id) {
    ctx.status = 400;
    ctx.body = { success: false, message: '缺少告警ID' };
    return;
  }

  const plan = emergencyPlanService.generateEmergencyPlan(alarm_id);
  if (!plan) {
    ctx.status = 404;
    ctx.body = { success: false, message: '告警不存在，无法生成方案' };
    return;
  }

  ctx.body = { success: true, data: plan };
});

router.post('/:id/status', async (ctx) => {
  const { status } = ctx.request.body;
  if (!status) {
    ctx.status = 400;
    ctx.body = { success: false, message: '缺少状态参数' };
    return;
  }

  const plan = emergencyPlanService.updatePlanStatus(ctx.params.id, status);
  if (!plan) {
    ctx.status = 404;
    ctx.body = { success: false, message: '方案不存在' };
    return;
  }

  ctx.body = { success: true, data: plan };
});

router.get('/templates/list', async (ctx) => {
  const templates = emergencyPlanService.emergencyPlanTemplates;
  const templateList = Object.keys(templates).map(key => ({
    type: key,
    title: templates[key].title,
    estimatedDuration: templates[key].estimatedDuration
  }));
  ctx.body = { success: true, data: templateList };
});

module.exports = router;
