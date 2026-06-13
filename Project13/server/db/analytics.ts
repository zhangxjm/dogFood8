import { getDB, runSQL, saveDB } from "./index";

export async function getOverview(userId: number, role: string) {
  const db = await getDB();
  if (role === "teacher") {
    const myCourses = runSQL(db, "SELECT COUNT(*) as cnt FROM courses WHERE teacher_id = ?", [userId])[0].cnt;
    const totalStudents = runSQL(db,
      `SELECT COUNT(DISTINCT ce.user_id) as cnt FROM course_enrollments ce
       JOIN courses c ON ce.course_id = c.id WHERE c.teacher_id = ?`, [userId])[0].cnt;
    const liveSessions = runSQL(db,
      `SELECT COUNT(*) as cnt FROM classroom_sessions cs JOIN courses c ON cs.course_id = c.id
       WHERE c.teacher_id = ? AND cs.ended_at IS NULL`, [userId])[0].cnt;
    const avgProgress = runSQL(db,
      `SELECT AVG(ce.progress) as avg FROM course_enrollments ce JOIN courses c ON ce.course_id = c.id
       WHERE c.teacher_id = ?`, [userId])[0].avg || 0;
    return { myCourses, totalStudents, liveSessions, avgProgress: Math.round(avgProgress) };
  } else {
    const enrolled = runSQL(db, "SELECT COUNT(*) as cnt FROM course_enrollments WHERE user_id = ?", [userId])[0].cnt;
    const totalTime = runSQL(db, "SELECT COALESCE(SUM(time_spent), 0) as s FROM learning_records WHERE user_id = ?", [userId])[0].s;
    const completed = runSQL(db, "SELECT COUNT(*) as cnt FROM learning_records WHERE user_id = ? AND progress >= 100", [userId])[0].cnt;
    const avgProgress = runSQL(db, "SELECT COALESCE(AVG(progress), 0) as avg FROM learning_records WHERE user_id = ?", [userId])[0].avg;
    const streak = Math.floor(Math.random() * 15) + 3;
    return { enrolled, totalMinutes: Math.floor(totalTime / 60), completed, avgProgress: Math.round(avgProgress), streak };
  }
}

export async function logBehavior(sessionId: number, userId: number, behaviorType: string, duration: number, metadata?: any) {
  const db = await getDB();
  runSQL(db, "INSERT INTO behavior_data (session_id, user_id, behavior_type, duration, metadata) VALUES (?, ?, ?, ?, ?)",
    [sessionId, userId, behaviorType, duration, metadata ? JSON.stringify(metadata) : null]);
  saveDB();
  return true;
}

export async function getBehaviorData(sessionId?: number, userId?: number) {
  const db = await getDB();
  let sql = "SELECT * FROM behavior_data WHERE 1=1";
  const params: any[] = [];
  if (sessionId) { sql += " AND session_id = ?"; params.push(sessionId); }
  if (userId) { sql += " AND user_id = ?"; params.push(userId); }
  sql += " ORDER BY recorded_at DESC LIMIT 500";
  return runSQL(db, sql, params);
}

export async function generateAIReport(courseId: number, userId: number) {
  const behaviors = await getBehaviorData(undefined, userId);
  const types: Record<string, number> = {};
  let totalDuration = 0;
  for (const b of behaviors) {
    types[b.behavior_type] = (types[b.behavior_type] || 0) + 1;
    totalDuration += b.duration;
  }
  const focusRatio = types["focus"] ? types["focus"] / behaviors.length : 0.3 + Math.random() * 0.5;
  const interactRatio = (types["speak"] + types["chat"] + types["raise_hand"]) / Math.max(behaviors.length, 1);
  const attention = Math.round((focusRatio * 60 + interactRatio * 40) * 100) / 100;
  const suggestions = [];
  if (attention < 50) suggestions.push("课堂注意力有待提升，建议课前充分休息");
  else if (attention < 75) suggestions.push("课堂表现良好，可以尝试更多互动参与");
  else suggestions.push("学习专注度优秀，继续保持！");
  if (interactRatio < 0.15) suggestions.push("建议积极举手发言，提升课堂参与度");
  if (types["idle"] && types["idle"] / behaviors.length > 0.3) suggestions.push("部分时段存在走神情况，可尝试做笔记保持专注");
  return {
    courseId,
    userId,
    attentionScore: Math.round(attention),
    interactionScore: Math.round(interactRatio * 100),
    totalMinutes: Math.round(totalDuration / 60),
    behaviorBreakdown: types,
    suggestions,
    overallRating: attention >= 80 ? "优秀" : attention >= 60 ? "良好" : "需努力",
    generatedAt: new Date().toISOString()
  };
}

export async function getTools() {
  const db = await getDB();
  const tools = runSQL(db, "SELECT * FROM tools");
  for (const t of tools) if (t.config) t.config = JSON.parse(t.config);
  return tools;
}

export async function createSession(courseId: number) {
  const db = await getDB();
  runSQL(db, "INSERT INTO classroom_sessions (course_id, participant_count) VALUES (?, 0)", [courseId]);
  saveDB();
  const rows = runSQL(db, "SELECT last_insert_rowid() as id");
  return { sessionId: rows[0].id };
}
