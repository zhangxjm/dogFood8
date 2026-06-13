import initSqlJs, { Database, SqlJsStatic } from "sql.js";
import * as fs from "fs";
import * as path from "path";

const DB_PATH = path.join(process.cwd(), "data", "classroom.db");
const WASM_PATH = path.join(process.cwd(), "node_modules", "sql.js", "dist", "sql-wasm.wasm");

let dbInstance: Database | null = null;
let SQL: SqlJsStatic | null = null;

async function ensureDir() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export async function getDB(): Promise<Database> {
  if (dbInstance) return dbInstance;
  if (!SQL) {
    SQL = await initSqlJs({
      locateFile: (file: string) => {
        if (file === "sql-wasm.wasm") return WASM_PATH;
        return file;
      }
    });
  }
  await ensureDir();
  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    dbInstance = new SQL.Database(buffer);
  } else {
    dbInstance = new SQL.Database();
  }
  return dbInstance;
}

export function saveDB() {
  if (!dbInstance || !SQL) return;
  const data = dbInstance.export();
  const buffer = Buffer.from(data);
  ensureDir();
  fs.writeFileSync(DB_PATH, buffer);
}

export function runSQL(db: Database, sql: string, params: any[] = []): any {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const results: any[] = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  stmt.free();
  return results;
}

export function runSQLExec(db: Database, sql: string) {
  db.run(sql);
}
