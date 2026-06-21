const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');
const config = require('../config/config');

let db = null;
let SQL = null;

async function initDb() {
  if (db) return db;

  SQL = await initSqlJs();

  const dataDir = path.dirname(config.database.path);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (fs.existsSync(config.database.path)) {
    const fileBuffer = fs.readFileSync(config.database.path);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
    saveDb();
  }

  return db;
}

function getDb() {
  if (!db) {
    throw new Error('Database not initialized. Call initDb() first.');
  }
  return db;
}

let saveTimeout = null;
let saveNeeded = false;

function saveDb() {
  saveNeeded = true;

  if (saveTimeout) return;

  saveTimeout = setTimeout(() => {
    saveTimeout = null;
    if (!saveNeeded || !db) return;

    try {
      const data = db.export();
      const buffer = Buffer.from(data);
      const dataDir = path.dirname(config.database.path);
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      fs.writeFileSync(config.database.path, buffer);
      saveNeeded = false;
    } catch (err) {
      console.error('Failed to save database:', err);
    }
  }, 100);
}

function forceSaveDb() {
  if (!db) return;
  try {
    const data = db.export();
    const buffer = Buffer.from(data);
    const dataDir = path.dirname(config.database.path);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(config.database.path, buffer);
    saveNeeded = false;
  } catch (err) {
    console.error('Failed to save database:', err);
  }
}

function run(query, params = []) {
  const database = getDb();
  const stmt = database.prepare(query);
  try {
    stmt.bind(params);
    stmt.step();
  } finally {
    stmt.free();
  }
  saveDb();
}

function all(query, params = []) {
  const database = getDb();
  const stmt = database.prepare(query);
  const results = [];
  try {
    stmt.bind(params);
    while (stmt.step()) {
      results.push(stmt.getAsObject());
    }
  } finally {
    stmt.free();
  }
  return results;
}

function get(query, params = []) {
  const results = all(query, params);
  return results[0] || null;
}

function prepare(query) {
  const database = getDb();
  const stmt = database.prepare(query);
  let isFreed = false;

  return {
    run: function(...params) {
      if (isFreed) throw new Error('Statement already freed');
      stmt.reset();
      stmt.bind(params);
      stmt.step();
      saveDb();
      return this;
    },
    all: function(...params) {
      if (isFreed) throw new Error('Statement already freed');
      stmt.reset();
      stmt.bind(params);
      const results = [];
      while (stmt.step()) {
        results.push(stmt.getAsObject());
      }
      return results;
    },
    get: function(...params) {
      const results = this.all(...params);
      return results[0] || null;
    },
    free: function() {
      if (!isFreed) {
        stmt.free();
        isFreed = true;
      }
    }
  };
}

function exec(sql) {
  const database = getDb();
  database.exec(sql);
  saveDb();
}

module.exports = {
  initDb,
  getDb,
  saveDb,
  forceSaveDb,
  run,
  all,
  get,
  prepare,
  exec
};
