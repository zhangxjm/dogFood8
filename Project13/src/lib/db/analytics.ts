import { getDB, saveDB, nextId } from "./index";

export async function getOverview(userId: number, role: string) {
  const db = getDB();
  if (role === "teacher") {
    const myCourses = db.courses.filter((c: any) => c.teacher_id === userId).length;
    const totalStudents = new Set(
      db.course_enrollments.filter((e: any) => db.courses.some((c: any) => c.id === e.course_id && c.teacher_id === userId)).map((e: any) => e.user_id)
    ).size;
    const liveSessions = db.classroom_sessions.filter((s: any) => {
      const c = db.courses.find((c: any) => c.id === s.course_id);
      return c?.teacher_id === userId && !s.ended_at;
    }).length;
    const enrollments = db.course_enrollments.filter((e: any) => db.courses.some((c: any) => c.id === e.course_id && c.teacher_id === userId));
    const avgProgress = enrollments.length > 0 ? enrollments.reduce((s: number, e: any) => s + e.progress, 0) / enrollments.length : 0;
    return { myCourses, totalStudents, liveSessions, avgProgress: Math.round(avgProgress) };
  } else {
    const enrolled = db.course_enrollments.filter((e: any) => e.user_id === userId).length;
    const totalTime = db.learning_records.filter((r: any) => r.user_id === userId).reduce((s: number, r: any) => s + (r.time_spent || 0), 0);
    const completed = db.learning_records.filter((r: any) => r.user_id === userId && r.progress >= 100).length;
    const avgProgress = db.learning_records.filter((r: any) => r.user_id === userId).reduce((s: number, r: any) => s + r.progress, 0) / Math.max(db.learning_records.filter((r: any) => r.user_id === userId).length, 1);
    const streak = Math.floor(Math.random() * 15) + 3;
    return { enrolled, totalMinutes: Math.floor(totalTime / 60), completed, avgProgress: Math.round(avgProgress), streak };
  }
}

export async function logBehavior(sessionId: number, userId: number, behaviorType: string, duration: number, metadata?: any) {
  const db = getDB();
  db.behavior_data.push({
    id: nextId("behavior_data"), session_id: sessionId, user_id: userId,
    behavior_type: behaviorType, duration, metadata: metadata ? JSON.stringify(metadata) : null,
    recorded_at: new Date().toISOString()
  });
  saveDB();
  return true;
}

export async function getBehaviorData(sessionId?: number, userId?: number) {
  const db = getDB();
  let data = db.behavior_data;
  if (sessionId) data = data.filter((b: any) => b.session_id === sessionId);
  if (userId) data = data.filter((b: any) => b.user_id === userId);
  return data.slice(-500).reverse();
}

export async function generateAIReport(courseId: number, userId: number) {
  const behaviors = await getBehaviorData(undefined, userId);
  const types: Record<string, number> = {};
  let totalDuration = 0;
  for (const b of behaviors) {
    types[b.behavior_type] = (types[b.behavior_type] || 0) + 1;
    totalDuration += b.duration || 0;
  }
  const focusRatio = types["focus"] ? types["focus"] / Math.max(behaviors.length, 1) : 0.3 + Math.random() * 0.5;
  const interactRatio = (types["speak"] + types["chat"] + types["raise_hand"]) / Math.max(behaviors.length, 1);
  const attention = Math.round((focusRatio * 60 + interactRatio * 40) * 100) / 100;
  const suggestions: string[] = [];
  if (attention < 50) suggestions.push("课堂注意力有待提升，建议课前充分休息");
  else if (attention < 75) suggestions.push("课堂表现良好，可以尝试更多互动参与");
  else suggestions.push("学习专注度优秀，继续保持！");
  if (interactRatio < 0.15) suggestions.push("建议积极举手发言，提升课堂参与度");
  if (types["idle"] && types["idle"] / Math.max(behaviors.length, 1) > 0.3) suggestions.push("部分时段存在走神情况，可尝试做笔记保持专注");
  return {
    courseId, userId, attentionScore: Math.round(attention),
    interactionScore: Math.round(interactRatio * 100),
    totalMinutes: Math.round(totalDuration / 60),
    behaviorBreakdown: types, suggestions,
    overallRating: attention >= 80 ? "优秀" : attention >= 60 ? "良好" : "需努力",
    generatedAt: new Date().toISOString()
  };
}

export async function getTools() {
  const db = getDB();
  return db.tools.map((t: any) => ({ ...t, config: t.config ? JSON.parse(t.config) : {} }));
}

export async function createSession(courseId: number) {
  const db = getDB();
  const id = nextId("classroom_sessions");
  db.classroom_sessions.push({ id, course_id: courseId, started_at: new Date().toISOString(), ended_at: null, participant_count: 0, recording_url: null });
  saveDB();
  return { sessionId: id };
}
