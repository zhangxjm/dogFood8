import * as fs from "fs";
import * as path from "path";

const DB_PATH = path.join(process.cwd(), "data", "db.json");

interface DBSchema {
  users: any[];
  courses: any[];
  course_enrollments: any[];
  quizzes: any[];
  questions: any[];
  quiz_answers: any[];
  classroom_sessions: any[];
  behavior_data: any[];
  learning_records: any[];
  tools: any[];
  tool_states: any[];
  _counters: Record<string, number>;
}

function getDefaultDB(): DBSchema {
  return {
    users: [],
    courses: [],
    course_enrollments: [],
    quizzes: [],
    questions: [],
    quiz_answers: [],
    classroom_sessions: [],
    behavior_data: [],
    learning_records: [],
    tools: [],
    tool_states: [],
    _counters: {}
  };
}

let cache: DBSchema | null = null;

function ensureDir() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

export function getDB(): DBSchema {
  if (cache) return cache;
  ensureDir();
  if (fs.existsSync(DB_PATH)) {
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    cache = JSON.parse(raw);
  } else {
    cache = getDefaultDB();
  }
  return cache!;
}

export function saveDB() {
  if (!cache) return;
  ensureDir();
  fs.writeFileSync(DB_PATH, JSON.stringify(cache, null, 2));
}

export function nextId(table: string): number {
  const db = getDB();
  if (!db._counters[table]) db._counters[table] = 1;
  const id = db._counters[table];
  db._counters[table] = id + 1;
  return id;
}

export function resetCache() {
  cache = null;
}
