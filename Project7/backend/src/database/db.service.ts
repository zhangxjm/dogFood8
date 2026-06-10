import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import initSqlJs, { Database } from 'sql.js';

const SCHEMA = `
CREATE TABLE IF NOT EXISTS ships (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  imoNumber TEXT DEFAULT '',
  length REAL DEFAULT 0,
  capacity INTEGER DEFAULT 0,
  containersOnBoard INTEGER DEFAULT 0,
  x REAL DEFAULT 0,
  y REAL DEFAULT 0,
  z REAL DEFAULT 0,
  rotation REAL DEFAULT 0,
  destination TEXT DEFAULT '',
  status TEXT DEFAULT 'anchored',
  targetBerth INTEGER DEFAULT 0,
  speed REAL DEFAULT 0,
  flag TEXT DEFAULT '',
  agent TEXT DEFAULT '',
  eta TEXT DEFAULT '',
  etd TEXT DEFAULT '',
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS containers (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  size TEXT DEFAULT '20ft',
  content TEXT DEFAULT '',
  weight REAL DEFAULT 0,
  status TEXT DEFAULT 'stacked',
  x REAL DEFAULT 0,
  y REAL DEFAULT 0,
  z REAL DEFAULT 0,
  stackYard TEXT DEFAULT '',
  bay INTEGER DEFAULT 0,
  row INTEGER DEFAULT 0,
  tier INTEGER DEFAULT 0,
  fromPort TEXT DEFAULT '',
  toPort TEXT DEFAULT '',
  carrier TEXT DEFAULT '',
  owner TEXT DEFAULT '',
  customsStatus TEXT DEFAULT '',
  currentShipId TEXT DEFAULT '',
  targetCraneId TEXT DEFAULT '',
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cranes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT DEFAULT 'quay',
  status TEXT DEFAULT 'idle',
  x REAL DEFAULT 0,
  y REAL DEFAULT 0,
  z REAL DEFAULT 0,
  rotation REAL DEFAULT 0,
  trolleyX REAL DEFAULT 0,
  liftHeight REAL DEFAULT 0,
  currentContainerId TEXT DEFAULT '',
  targetContainerId TEXT DEFAULT '',
  targetX REAL DEFAULT 0,
  targetZ REAL DEFAULT 0,
  efficiency INTEGER DEFAULT 0,
  totalMoves INTEGER DEFAULT 0,
  operatorName TEXT DEFAULT '',
  lastMaintenance TEXT DEFAULT '',
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS operations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT DEFAULT 'move',
  status TEXT DEFAULT 'pending',
  priority TEXT DEFAULT 'medium',
  targetType TEXT DEFAULT '',
  targetId TEXT DEFAULT '',
  craneId TEXT DEFAULT '',
  shipId TEXT DEFAULT '',
  containerId TEXT DEFAULT '',
  fromX REAL DEFAULT 0,
  fromY REAL DEFAULT 0,
  fromZ REAL DEFAULT 0,
  toX REAL DEFAULT 0,
  toY REAL DEFAULT 0,
  toZ REAL DEFAULT 0,
  assignedUser TEXT DEFAULT '',
  description TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  progress INTEGER DEFAULT 0,
  startTime TEXT DEFAULT '',
  endTime TEXT DEFAULT '',
  estimatedDuration REAL DEFAULT 0,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS congestion_records (
  id TEXT PRIMARY KEY,
  location TEXT DEFAULT '',
  level TEXT DEFAULT 'low',
  score REAL DEFAULT 0,
  waitingShips INTEGER DEFAULT 0,
  activeCranes INTEGER DEFAULT 0,
  pendingOperations INTEGER DEFAULT 0,
  stackedContainers INTEGER DEFAULT 0,
  averageWaitTime REAL DEFAULT 0,
  prediction TEXT DEFAULT '',
  suggestions TEXT DEFAULT '',
  timestamp TEXT DEFAULT '',
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_sessions (
  id TEXT PRIMARY KEY,
  sessionId TEXT NOT NULL,
  userId TEXT NOT NULL,
  userName TEXT NOT NULL,
  role TEXT DEFAULT 'viewer',
  currentView TEXT DEFAULT '',
  cursorX REAL DEFAULT 0,
  cursorY REAL DEFAULT 0,
  cursorZ REAL DEFAULT 0,
  color TEXT DEFAULT '',
  lastAction TEXT DEFAULT '',
  selectedObject TEXT DEFAULT '',
  connectedAt TEXT DEFAULT '',
  lastHeartbeat TEXT DEFAULT '',
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ships_status ON ships(status);
CREATE INDEX IF NOT EXISTS idx_containers_status ON containers(status);
CREATE INDEX IF NOT EXISTS idx_containers_code ON containers(code);
CREATE INDEX IF NOT EXISTS idx_cranes_status ON cranes(status);
CREATE INDEX IF NOT EXISTS idx_operations_status ON operations(status);
CREATE INDEX IF NOT EXISTS idx_operations_priority ON operations(priority);
`;

@Injectable()
export class DatabaseService {
  private db: Database;
  private dbPath: string;
  private saveTimer: any;

  async init(dbPath: string) {
    this.dbPath = dbPath;
    const SQL = await initSqlJs();
    let data: Uint8Array | undefined;
    if (fs.existsSync(dbPath)) {
      const buf = fs.readFileSync(dbPath);
      data = new Uint8Array(buf);
    }
    this.db = new SQL.Database(data);
    this.startAutoSave();
  }

  initSchema(): void {
    this.db.run(SCHEMA);
    this.save();
  }

  private startAutoSave(): void {
    if (this.saveTimer) clearInterval(this.saveTimer);
    this.saveTimer = setInterval(() => this.save(), 5000);
  }

  save(): void {
    try {
      const data = this.db.export();
      const buf = Buffer.from(data);
      const tmpPath = this.dbPath + '.tmp';
      fs.writeFileSync(tmpPath, buf);
      if (fs.existsSync(this.dbPath)) {
        fs.unlinkSync(this.dbPath);
      }
      fs.renameSync(tmpPath, this.dbPath);
    } catch (e) {
      // silent
    }
  }

  query<T = any>(sql: string, params: any[] = []): T[] {
    const stmt = this.db.prepare(sql);
    stmt.bind(params);
    const rows: T[] = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject() as T);
    }
    stmt.free();
    return rows;
  }

  exec(sql: string, params: any[] = []): { changes: number; lastInsertRowid: number } {
    this.db.run(sql, params);
    const info = this.query('SELECT changes() as changes, last_insert_rowid() as id')[0] as any;
    this.save();
    return { changes: info?.changes || 0, lastInsertRowid: info?.id || 0 };
  }

  findOne<T = any>(table: string, id: string): T | null {
    const rows = this.query<T>(`SELECT * FROM ${table} WHERE id = ? LIMIT 1`, [id]);
    return rows[0] || null;
  }

  findAll<T = any>(table: string, where?: string, params?: any[], orderBy?: string, limit?: number): T[] {
    let sql = `SELECT * FROM ${table}`;
    const p: any[] = [];
    if (where) {
      sql += ' WHERE ' + where;
      if (params) p.push(...params);
    }
    if (orderBy) sql += ' ORDER BY ' + orderBy;
    if (limit) sql += ' LIMIT ' + limit;
    return this.query<T>(sql, p);
  }

  count(table: string, where?: string, params?: any[]): number {
    let sql = `SELECT COUNT(*) as c FROM ${table}`;
    const p: any[] = [];
    if (where) {
      sql += ' WHERE ' + where;
      if (params) p.push(...params);
    }
    const rows = this.query<{ c: number }>(sql, p);
    return rows[0]?.c || 0;
  }

  insert(table: string, data: Record<string, any>): void {
    const keys = Object.keys(data);
    const values = Object.values(data);
    const placeholders = keys.map(() => '?').join(',');
    const columns = keys.join(',');
    this.exec(`INSERT INTO ${table} (${columns}) VALUES (${placeholders})`, values);
  }

  update(table: string, id: string, data: Record<string, any>): boolean {
    data.updatedAt = new Date().toISOString();
    const keys = Object.keys(data);
    const values = Object.values(data);
    const set = keys.map(k => `${k} = ?`).join(',');
    const result = this.exec(`UPDATE ${table} SET ${set} WHERE id = ?`, [...values, id]);
    return result.changes > 0;
  }

  remove(table: string, id: string): boolean {
    const result = this.exec(`DELETE FROM ${table} WHERE id = ?`, [id]);
    return result.changes > 0;
  }

  close(): void {
    if (this.saveTimer) clearInterval(this.saveTimer);
    this.save();
    this.db.close();
  }
}
