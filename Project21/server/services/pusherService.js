const Pusher = require('pusher');
const config = require('../config/config');

let pusher = null;
let pusherAvailable = false;
let warningShown = false;

function getPusher() {
  if (!pusher) {
    try {
      pusher = new Pusher({
        appId: config.pusher.appId,
        key: config.pusher.key,
        secret: config.pusher.secret,
        cluster: config.pusher.cluster,
        useTLS: config.pusher.useTLS,
        host: config.pusher.host,
        port: config.pusher.port
      });
      pusherAvailable = true;
      console.log('Pusher initialized');
    } catch (err) {
      if (!warningShown) {
        console.warn('Pusher initialization failed:', err.message);
        warningShown = true;
      }
      pusherAvailable = false;
    }
  }
  return pusher;
}

function trigger(channel, event, data) {
  return new Promise((resolve) => {
    try {
      const p = getPusher();
      if (!p || !pusherAvailable) {
        resolve({ status: 'skipped', reason: 'Pusher not available' });
        return;
      }

      p.trigger(channel, event, data)
        .then(result => resolve(result))
        .catch(err => {
          if (!warningShown) {
            console.warn('Pusher trigger failed:', err.message);
            warningShown = true;
          }
          resolve({ status: 'error', reason: err.message });
        });
    } catch (err) {
      if (!warningShown) {
        console.warn('Pusher trigger error:', err.message);
        warningShown = true;
      }
      resolve({ status: 'error', reason: err.message });
    }
  });
}

async function triggerBatch(batch) {
  try {
    const p = getPusher();
    if (!p || !pusherAvailable) {
      return { status: 'skipped', reason: 'Pusher not available' };
    }
    const result = await p.triggerBatch(batch);
    return result;
  } catch (err) {
    console.warn('Pusher batch trigger failed:', err.message);
    return { status: 'error', reason: err.message };
  }
}

module.exports = {
  getPusher,
  trigger,
  triggerBatch,
  isAvailable: () => pusherAvailable
};
