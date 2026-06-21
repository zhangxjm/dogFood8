const Router = require('koa-router');
const sseManager = require('../services/sseManager');
const { v4: uuidv4 } = require('uuid');

const router = new Router();

router.get('/api/sse', async (ctx) => {
  const clientId = ctx.query.clientId || uuidv4();

  sseManager.addClient(clientId, ctx);

  console.log(`SSE client connected: ${clientId}, total: ${sseManager.getClientCount()}`);

  sseManager.sendToClient(clientId, 'connected', {
    clientId,
    timestamp: new Date().toISOString(),
    message: 'Connected to SSE server'
  });

  ctx.respond = false;
});

router.get('/api/sse/status', async (ctx) => {
  ctx.body = {
    success: true,
    data: {
      clientCount: sseManager.getClientCount(),
      clientIds: sseManager.getClientIds()
    }
  };
});

module.exports = router;
