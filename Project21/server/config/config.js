const path = require('path');

module.exports = {
  port: process.env.PORT || 3000,
  database: {
    path: path.join(__dirname, '..', 'data', 'tunnel_monitor.db')
  },
  sse: {
    retryInterval: 3000,
    heartbeatInterval: 15000
  },
  pusher: {
    appId: process.env.PUSHER_APP_ID || 'tunnel-monitor',
    key: process.env.PUSHER_KEY || 'local-key',
    secret: process.env.PUSHER_SECRET || 'local-secret',
    cluster: process.env.PUSHER_CLUSTER || 'mt1',
    useTLS: false,
    host: 'localhost',
    port: 6001
  },
  monitoring: {
    dataUpdateInterval: 2000,
    alarmCheckInterval: 1000
  },
  gasThresholds: {
    methane: 1.0,
    carbonMonoxide: 25,
    hydrogenSulfide: 10
  },
  settlementThreshold: 50
};
