const Koa = require('koa');
const path = require('path');
const staticServe = require('koa-static');
const bodyParser = require('koa-bodyparser');
const cors = require('koa-cors');

const config = require('./config/config');
const { initDatabase } = require('./database/init');
const apiRouter = require('./routes/api');
const sseRouter = require('./routes/sse');
const emergencyRouter = require('./routes/emergency');
const monitoringService = require('./services/monitoringService');

async function startServer() {
  const app = new Koa();

  await initDatabase();

  app.use(cors());

  app.use(bodyParser());

  app.use(staticServe(path.join(__dirname, '..', 'public')));

  app.use(async (ctx, next) => {
    try {
      await next();
    } catch (err) {
      console.error('Server error:', err);
      ctx.status = err.status || 500;
      ctx.body = {
        success: false,
        message: err.message || 'Internal Server Error'
      };
    }
  });

  app.use(sseRouter.routes());
  app.use(sseRouter.allowedMethods());

  app.use(apiRouter.routes());
  app.use(apiRouter.allowedMethods());

  app.use(emergencyRouter.routes());
  app.use(emergencyRouter.allowedMethods());

  monitoringService.start();

  const server = app.listen(config.port, () => {
    console.log('='.repeat(60));
    console.log('  City Underground Utility Tunnel Monitoring System');
    console.log('='.repeat(60));
    console.log(`  Service started, port: ${config.port}`);
    console.log(`  URL: http://localhost:${config.port}`);
    console.log(`  SSE: http://localhost:${config.port}/api/sse`);
    console.log('='.repeat(60));
  });

  process.on('SIGINT', () => {
    console.log('\nShutting down service...');
    monitoringService.stop();
    server.close(() => {
      console.log('Service stopped');
      process.exit(0);
    });
  });

  return app;
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

module.exports = { startServer };
