import { getDB, saveDB, nextId } from "./index";
import * as bcrypt from "bcryptjs";

export async function initDatabase() {
  const db = getDB();
  if (db.users.length > 0) return db;

  const hash1 = bcrypt.hashSync("teacher123", 10);
  const hash2 = bcrypt.hashSync("student123", 10);
  const hash3 = bcrypt.hashSync("admin123", 10);

  const users = [
    { email: "teacher@edu.com", password_hash: hash1, name: "张老师", role: "teacher", avatar: "👨‍🏫" },
    { email: "student@edu.com", password_hash: hash2, name: "李同学", role: "student", avatar: "👨‍🎓" },
    { email: "admin@edu.com", password_hash: hash3, name: "系统管理员", role: "admin", avatar: "👨‍💼" }
  ];
  for (let i = 1; i <= 8; i++) {
    users.push({ email: `student${i}@edu.com`, password_hash: hash2, name: `学生${i}`, role: "student", avatar: "👨‍🎓" });
  }
  users.forEach(u => { u.id = nextId("users"); u.created_at = new Date().toISOString(); db.users.push(u); });

  const now = new Date();
  const courses = [
    { title: "元宇宙物理学导论", description: "探索虚拟世界中的物理定律与3D模型交互实验", teacher_id: 1, status: "live", cover_image: "🔬", cache_key: "phy_001" },
    { title: "人工智能与未来社会", description: "深度解析AI技术发展趋势与伦理思考", teacher_id: 1, status: "scheduled", cover_image: "🤖", cache_key: "ai_002" },
    { title: "数字艺术创意工坊", description: "使用虚拟教具创作3D数字艺术作品", teacher_id: 1, status: "scheduled", cover_image: "🎨", cache_key: "art_003" },
    { title: "太空探索虚拟体验", description: "沉浸式漫游太阳系行星与星际空间", teacher_id: 1, status: "ended", cover_image: "🚀", cache_key: "space_004" }
  ];
  courses.forEach((c, i) => {
    const id = nextId("courses");
    db.courses.push({
      id, ...c,
      scheduled_at: new Date(now.getTime() + (i - 1) * 86400000).toISOString(),
      created_at: new Date().toISOString(), updated_at: new Date().toISOString()
    });
    for (let uid = 2; uid <= 10; uid++) {
      if (Math.random() > 0.3 || i === 0) {
        db.course_enrollments.push({ id: nextId("course_enrollments"), user_id: uid, course_id: id, progress: Math.round(Math.random() * 80), enrolled_at: new Date().toISOString() });
        db.learning_records.push({ id: nextId("learning_records"), user_id: uid, course_id: id, progress: Math.round(Math.random() * 80), time_spent: Math.floor(Math.random() * 3600), last_position: `00:${Math.floor(Math.random() * 30)}:00`, last_accessed: new Date().toISOString() });
      }
    }
  });

  db.quizzes.push({ id: nextId("quizzes"), course_id: 1, title: "物理基础概念测试", duration: 300, created_at: new Date().toISOString() });
  const quizQuestions = [
    { quiz_id: 1, content: "光在真空中的传播速度约为多少？", type: "single", options: JSON.stringify(["3x10^5 km/s", "3x10^8 m/s", "1.5x10^8 m/s", "3x10^6 m/s"]), answer: "B", order_num: 1 },
    { quiz_id: 1, content: "牛顿第一定律也被称为什么？", type: "single", options: JSON.stringify(["加速度定律", "惯性定律", "作用力定律", "万有引力定律"]), answer: "B", order_num: 2 },
    { quiz_id: 1, content: "以下哪些属于矢量物理量？", type: "multiple", options: JSON.stringify(["速度", "质量", "力", "时间"]), answer: "A,C", order_num: 3 },
    { quiz_id: 1, content: "地球表面重力加速度g约等于9.8m/s²", type: "truefalse", options: JSON.stringify(["正确", "错误"]), answer: "A", order_num: 4 }
  ];
  quizQuestions.forEach(q => { q.id = nextId("questions"); db.questions.push(q); });

  const sessionId = nextId("classroom_sessions");
  db.classroom_sessions.push({ id: sessionId, course_id: 1, started_at: new Date().toISOString(), ended_at: null, participant_count: 12, recording_url: null });
  const behaviorTypes = ["join", "speak", "chat", "raise_hand", "focus", "idle"];
  for (let uid = 2; uid <= 10; uid++) {
    for (let j = 0; j < 5; j++) {
      db.behavior_data.push({ id: nextId("behavior_data"), session_id: sessionId, user_id: uid, behavior_type: behaviorTypes[Math.floor(Math.random() * behaviorTypes.length)], duration: Math.random() * 300, metadata: JSON.stringify({ x: Math.random(), y: Math.random() }), recorded_at: new Date().toISOString() });
    }
  }

  const tools = [
    { name: "电子白板", type: "whiteboard", config: JSON.stringify({ width: 1920, height: 1080 }) },
    { name: "3D原子模型", type: "model3d", config: JSON.stringify({ model: "atom", scale: 1.5 }) },
    { name: "化学实验台", type: "simulation", config: JSON.stringify({ sim: "chemistry", elements: ["H", "O", "C"] }) },
    { name: "地理沙盘", type: "model3d", config: JSON.stringify({ model: "earth", layers: true }) },
    { name: "数学图形计算器", type: "whiteboard", config: JSON.stringify({ graph: true, has3d: true }) }
  ];
  tools.forEach(t => { t.id = nextId("tools"); db.tools.push(t); });

  saveDB();
  return db;
}
