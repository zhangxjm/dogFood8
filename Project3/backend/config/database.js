const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

let db = null;
let SQL = null;

const dbPath = path.join(__dirname, '..', 'database.sqlite');

async function initDatabase() {
  if (!SQL) {
    SQL = await initSqlJs();
  }

  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'owner',
      phone TEXT,
      avatar TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS pet_owners (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE NOT NULL,
      real_name TEXT,
      address TEXT,
      city TEXT,
      emergency_contact_name TEXT,
      emergency_contact_phone TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS fosters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE NOT NULL,
      real_name TEXT,
      address TEXT,
      city TEXT,
      experience_years INTEGER DEFAULT 0,
      description TEXT,
      home_environment TEXT,
      price_per_day REAL DEFAULT 0,
      rating REAL DEFAULT 0,
      review_count INTEGER DEFAULT 0,
      is_verified INTEGER DEFAULT 0,
      latitude REAL,
      longitude REAL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS pets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      owner_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      breed TEXT,
      age INTEGER,
      weight REAL,
      gender TEXT,
      description TEXT,
      avatar TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (owner_id) REFERENCES pet_owners(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS pet_health_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pet_id INTEGER NOT NULL,
      record_type TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      record_date DATE NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS foster_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      owner_id INTEGER NOT NULL,
      pet_id INTEGER NOT NULL,
      foster_id INTEGER,
      title TEXT NOT NULL,
      description TEXT,
      start_date DATE NOT NULL,
      end_date DATE NOT NULL,
      price REAL,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (owner_id) REFERENCES pet_owners(id) ON DELETE CASCADE,
      FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE,
      FOREIGN KEY (foster_id) REFERENCES fosters(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS contracts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      request_id INTEGER UNIQUE NOT NULL,
      owner_id INTEGER NOT NULL,
      foster_id INTEGER NOT NULL,
      terms TEXT NOT NULL,
      deposit_amount REAL NOT NULL,
      status TEXT DEFAULT 'pending',
      owner_signed INTEGER DEFAULT 0,
      foster_signed INTEGER DEFAULT 0,
      signed_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (request_id) REFERENCES foster_requests(id) ON DELETE CASCADE,
      FOREIGN KEY (owner_id) REFERENCES pet_owners(id) ON DELETE CASCADE,
      FOREIGN KEY (foster_id) REFERENCES fosters(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS deposits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      contract_id INTEGER UNIQUE NOT NULL,
      amount REAL NOT NULL,
      status TEXT DEFAULT 'held',
      released_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (contract_id) REFERENCES contracts(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS daily_updates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      request_id INTEGER NOT NULL,
      foster_id INTEGER NOT NULL,
      content TEXT NOT NULL,
      update_date DATE NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (request_id) REFERENCES foster_requests(id) ON DELETE CASCADE,
      FOREIGN KEY (foster_id) REFERENCES fosters(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS daily_update_photos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      update_id INTEGER NOT NULL,
      photo_url TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (update_id) REFERENCES daily_updates(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS foster_reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      foster_id INTEGER NOT NULL,
      owner_id INTEGER NOT NULL,
      request_id INTEGER NOT NULL,
      rating INTEGER NOT NULL,
      comment TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (foster_id) REFERENCES fosters(id) ON DELETE CASCADE,
      FOREIGN KEY (owner_id) REFERENCES pet_owners(id) ON DELETE CASCADE,
      FOREIGN KEY (request_id) REFERENCES foster_requests(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS foster_photos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      foster_id INTEGER NOT NULL,
      photo_url TEXT NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (foster_id) REFERENCES fosters(id) ON DELETE CASCADE
    );
  `);

  saveDatabase();
  console.log('Database initialized successfully');
}

function saveDatabase() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  }
}

function prepare(sql) {
  return {
    run: function(...params) {
      const flattened = params.flat();
      const stmt = db.prepare(sql);
      stmt.run(flattened);
      stmt.free();
      saveDatabase();
      const lastIdResult = db.exec('SELECT last_insert_rowid() as id');
      return {
        lastInsertRowid: lastIdResult.length > 0 ? lastIdResult[0].values[0][0] : 0,
        changes: db.getRowsModified()
      };
    },
    
    get: function(...params) {
      const flattened = params.flat();
      const stmt = db.prepare(sql);
      stmt.bind(flattened);
      let result = undefined;
      if (stmt.step()) {
        result = stmt.getAsObject();
      }
      stmt.free();
      return result;
    },
    
    all: function(...params) {
      const flattened = params.flat();
      const stmt = db.prepare(sql);
      stmt.bind(flattened);
      const results = [];
      while (stmt.step()) {
        results.push(stmt.getAsObject());
      }
      stmt.free();
      return results;
    }
  };
}

function exec(sql) {
  db.run(sql);
  saveDatabase();
}

function getDb() {
  return {
    prepare,
    exec,
    _db: db
  };
}

module.exports = { db: getDb(), initDatabase, saveDatabase };
