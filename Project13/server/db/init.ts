import { getDB, runSQL, runSQLExec, saveDB } from "./index";
import * as bcrypt from "bcryptjs";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    avatar TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    teacher_id INTEGER NOT NULL,
    status TEXT DEFAULT 'draft',
    scheduled_at DATETIME,
    cover_image TEXT,
    cache_key TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS course_enrollments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    course_id INTEGER NOT NULL,
    progress REAL DEFAULT 0,
    enrolled_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, course_id)
);

CREATE TABLE IF NOT EXISTS quizzes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    duration INTEGER DEFAULT 300,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quiz_id INTEGER NOT NULL,
    content TEXT NOT NULL,
    type TEXT NOT NULL,
    options TEXT,
    answer TEXT NOT NULL,
    order_num INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS quiz_answers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quiz_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    answers TEXT NOT NULL,
    score REAL DEFAULT 0,
    time_spent INTEGER DEFAULT 0,
    submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS classroom_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER NOT NULL,
    started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    ended_at DATETIME,
    participant_count INTEGER DEFAULT 0,
    recording_url TEXT
);

CREATE TABLE IF NOT EXISTS behavior_data (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    behavior_type TEXT NOT NULL,
    duration REAL DEFAULT 0,
    metadata TEXT,
    recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS learning_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    course_id INTEGER NOT NULL,
    progress REAL DEFAULT 0,
    time_spent INTEGER DEFAULT 0,
    last_position TEXT,
    last_accessed DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, course_id)
);

CREATE TABLE IF NOT EXISTS tools (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    config TEXT
);

CREATE TABLE IF NOT EXISTS tool_states (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tool_id INTEGER NOT NULL,
    session_id INTEGER NOT NULL,
    state TEXT NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`;

export async function initDatabase() {
  const db = await getDB();
  runSQLExec(db, SCHEMA);

  const userCount = runSQL(db, "SELECT COUNT(*) as cnt FROM users");
  if (userCount[0]?.cnt === 0) {
    await seedData(db);
  }
  saveDB();
  return db;
}

async function seedData(db: any) {
  const hash1 = bcrypt.hashSync("teacher123", 10);
  const hash2 = bcrypt.hashSync("student123", 10);
  const hash3 = bcrypt.hashSync("admin123", 10);

  runSQL(db,
    "INSERT INTO users (email, password_hash, name, role, avatar) VALUES (?, ?, ?, ?, ?)",
    ["teacher@edu.com", hash1, "张老师", "teacher", "👨‍🏫"]
  );
  runSQL(db,
    "INSERT INTO users (email, password_hash, name, role, avatar) VALUES (?, ?, ?, ?, ?)",
    ["student@edu.com", hash2, "李同学", "student", "👨‍🎓"]
  );
  runSQL(db,
    "INSERT INTO users (email, password_hash, name, role, avatar) VALUES (?, ?, ?, ?, ?)",
    ["admin@edu.com", hash3, "系统管理员", "admin", "👨‍💼"]
  );
  for (let i = 1; i <= 8; i++) {
    runSQL(db,
      "INSERT INTO users (email, password_hash, name, role, avatar) VALUES (?, ?, ?, ?, ?)",
      [`student${i}@edu.com`, hash2, `学生${i}`, "student", "👨‍🎓"]
    );
  }

  const now = new Date();
  const later1 = new Date(now.getTime() + 3600000).toISOString();
  const later2 = new Date(now.getTime() + 86400000).toISOString();
  const earlier = new Date(now.getTime() - 3600000).toISOString();

  runSQL(db,
    "INSERT INTO courses (title, description, teacher_id, status, scheduled_at, cover_image, cache_key) VALUES (?, ?, ?, ?, ?, ?, ?)",
    ["元宇宙物理学导论", "探索虚拟世界中的物理定律与3D模型交互实验", 1, "live", earlier, "🔬", "phy_001"]
  );
  runSQL(db,
    "INSERT INTO courses (title, description, teacher_id, status, scheduled_at, cover_image, cache_key) VALUES (?, ?, ?, ?, ?, ?, ?)",
    ["人工智能与未来社会", "深度解析AI技术发展趋势与伦理思考", 1, "scheduled", later1, "🤖", "ai_002"]
  );
  runSQL(db,
    "INSERT INTO courses (title, description, teacher_id, status, scheduled_at, cover_image, cache_key) VALUES (?, ?, ?, ?, ?, ?, ?)",
    ["数字艺术创意工坊", "使用虚拟教具创作3D数字艺术作品", 1, "scheduled", later2, "🎨", "art_003"]
  );
  runSQL(db,
    "INSERT INTO courses (title, description, teacher_id, status, scheduled_at, cover_image, cache_key) VALUES (?, ?, ?, ?, ?, ?, ?)",
    ["太空探索虚拟体验", "沉浸式漫游太阳系行星与星际空间", 1, "ended", earlier, "🚀", "space_004"]
  );

  for (let i = 2; i <= 10; i++) {
    runSQL(db, "INSERT OR IGNORE INTO course_enrollments (user_id, course_id, progress) VALUES (?, ?, ?)", [i, 1, Math.random() * 80]);
    runSQL(db, "INSERT OR IGNORE INTO course_enrollments (user_id, course_id, progress) VALUES (?, ?, ?)", [i, 2, Math.random() * 30]);
    runSQL(db, "INSERT OR IGNORE INTO learning_records (user_id, course_id, progress, time_spent, last_position) VALUES (?, ?, ?, ?, ?)",
      [i, 1, Math.random() * 80, Math.floor(Math.random() * 3600), "00:" + Math.floor(Math.random() * 30) + ":00"]);
  }

  runSQL(db, "INSERT INTO quizzes (course_id, title, duration) VALUES (?, ?, ?)", [1, "物理基础概念测试", 300]);
  runSQL(db, "INSERT INTO questions (quiz_id, content, type, options, answer, order_num) VALUES (?, ?, ?, ?, ?, ?)",
    [1, "光在真空中的传播速度约为多少？", "single",
     JSON.stringify(["3x10^5 km/s", "3x10^8 m/s", "1.5x10^8 m/s", "3x10^6 m/s"]),
     "B", 1]);
  runSQL(db, "INSERT INTO questions (quiz_id, content, type, options, answer, order_num) VALUES (?, ?, ?, ?, ?, ?)",
    [1, "牛顿第一定律也被称为什么？", "single",
     JSON.stringify(["加速度定律", "惯性定律", "作用力定律", "万有引力定律"]),
     "B", 2]);
  runSQL(db, "INSERT INTO questions (quiz_id, content, type, options, answer, order_num) VALUES (?, ?, ?, ?, ?, ?)",
    [1, "以下哪些属于矢量物理量？", "multiple",
     JSON.stringify(["速度", "质量", "力", "时间"]),
     "A,C", 3]);
  runSQL(db, "INSERT INTO questions (quiz_id, content, type, options, answer, order_num) VALUES (?, ?, ?, ?, ?, ?)",
    [1, "地球表面重力加速度g约等于9.8m/s²", "truefalse",
     JSON.stringify(["正确", "错误"]),
     "A", 4]);

  runSQL(db, "INSERT INTO classroom_sessions (course_id, started_at, participant_count) VALUES (?, ?, ?)", [1, earlier, 12]);
  runSQL(db, "INSERT INTO classroom_sessions (course_id, started_at, participant_count) VALUES (?, ?, ?)", [4, earlier, 8]);

  for (let i = 2; i <= 10; i++) {
    const types = ["join", "speak", "chat", "raise_hand", "focus", "idle"];
    for (let j = 0; j < 5; j++) {
      runSQL(db, "INSERT INTO behavior_data (session_id, user_id, behavior_type, duration, metadata) VALUES (?, ?, ?, ?, ?)",
        [1, i, types[Math.floor(Math.random() * types.length)], Math.random() * 300, JSON.stringify({ x: Math.random(), y: Math.random() })]);
    }
  }

  runSQL(db, "INSERT INTO tools (name, type, config) VALUES (?, ?, ?)", ["电子白板", "whiteboard", JSON.stringify({ width: 1920, height: 1080 })]);
  runSQL(db, "INSERT INTO tools (name, type, config) VALUES (?, ?, ?)", ["3D原子模型", "model3d", JSON.stringify({ model: "atom", scale: 1.5 })]);
  runSQL(db, "INSERT INTO tools (name, type, config) VALUES (?, ?, ?)", ["化学实验台", "simulation", JSON.stringify({ sim: "chemistry", elements: ["H", "O", "C"] })]);
  runSQL(db, "INSERT INTO tools (name, type, config) VALUES (?, ?, ?)", ["地理沙盘", "model3d", JSON.stringify({ model: "earth", layers: true })]);
  runSQL(db, "INSERT INTO tools (name, type, config) VALUES (?, ?, ?)", ["数学图形计算器", "whiteboard", JSON.stringify({ graph: true, has3d: true })]);
}
