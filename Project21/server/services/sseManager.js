const EventEmitter = require('events');
const config = require('../config/config');

class SSEManager extends EventEmitter {
  constructor() {
    super();
    this.clients = new Map();
    this.heartbeatInterval = null;
    this._startHeartbeat();
  }

  addClient(clientId, ctx) {
    ctx.request.socket.setTimeout(0);
    ctx.request.socket.setNoDelay(true);
    ctx.request.socket.setKeepAlive(true);

    ctx.set({
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no'
    });

    ctx.status = 200;

    ctx.body = ctx.request.socket;

    ctx.res.write(`:ok\n\n`);
    ctx.res.write(`retry: ${config.sse.retryInterval}\n\n`);

    this.clients.set(clientId, { ctx, createdAt: Date.now() });

    ctx.request.socket.on('close', () => {
      this.clients.delete(clientId);
      this.emit('client-disconnected', clientId);
    });

    this.emit('client-connected', clientId);
    return clientId;
  }

  sendToClient(clientId, event, data) {
    const client = this.clients.get(clientId);
    if (client) {
      this._writeEvent(client.ctx.res, event, data);
      return true;
    }
    return false;
  }

  broadcast(event, data) {
    let count = 0;
    for (const [clientId, client] of this.clients) {
      try {
        this._writeEvent(client.ctx.res, event, data);
        count++;
      } catch (err) {
        this.clients.delete(clientId);
      }
    }
    return count;
  }

  _writeEvent(res, event, data) {
    let message = '';
    if (event) {
      message += `event: ${event}\n`;
    }
    message += `data: ${JSON.stringify(data)}\n\n`;
    res.write(message);
  }

  _startHeartbeat() {
    this.heartbeatInterval = setInterval(() => {
      for (const [clientId, client] of this.clients) {
        try {
          client.ctx.res.write(`:heartbeat ${Date.now()}\n\n`);
        } catch (err) {
          this.clients.delete(clientId);
        }
      }
    }, config.sse.heartbeatInterval);
  }

  getClientCount() {
    return this.clients.size;
  }

  getClientIds() {
    return Array.from(this.clients.keys());
  }
}

const sseManager = new SSEManager();

module.exports = sseManager;
