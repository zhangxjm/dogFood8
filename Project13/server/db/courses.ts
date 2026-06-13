import { getDB, runSQL, saveDB } from "./index";

export async function getCourses(filter: { status?: string; userId?: number } = {}) {
  const db = await getDB();
  let sql = `SELECT c.*, u.name as teacher_name, u.avatar as teacher_avatar,
    (SELECT COUNT(*) FROM course_enrollments WHERE course_id = c.id) as enrollment_count
    FROM courses c LEFT JOIN users u ON c.teacher_id = u.id WHERE 1=1`;
  const params: any[] = [];
  if (filter.status) {
    sql += " AND c.status = ?";
    params.push(filter.status);
  }
  sql += " ORDER BY c.scheduled_at DESC";
  const courses = runSQL(db, sql, params);
  if (filter.userId) {
    for (const c of courses) {
      const prog = runSQL(db, "SELECT progress FROM course_enrollments WHERE user_id = ? AND course_id = ?", [filter.userId, c.id]);
      c.user_progress = prog[0]?.progress || 0;
      c.enrolled = prog.length > 0;
    }
  }
  return courses;
}

export async function getCourseById(id: number, userId?: number) {
  const db = await getDB();
  const rows = runSQL(db,
    `SELECT c.*, u.name as teacher_name, u.avatar as teacher_avatar
     FROM courses c LEFT JOIN users u ON c.teacher_id = u.id WHERE c.id = ?`,
    [id]);
  if (rows.length === 0) return null;
  const course = rows[0];
  if (userId) {
    const prog = runSQL(db, "SELECT progress FROM course_enrollments WHERE user_id = ? AND course_id = ?", [userId, id]);
    course.user_progress = prog[0]?.progress || 0;
    course.enrolled = prog.length > 0;
  }
  const students = runSQL(db,
    `SELECT u.id, u.name, u.avatar, ce.progress FROM course_enrollments ce
     JOIN users u ON ce.user_id = u.id WHERE ce.course_id = ?`, [id]);
  course.students = students;
  const quizzes = runSQL(db, "SELECT * FROM quizzes WHERE course_id = ?", [id]);
  course.quizzes = quizzes;
  return course;
}

export async function createCourse(data: { title: string; description: string; teacherId: number; scheduledAt: string; coverImage?: string }) {
  const db = await getDB();
  runSQL(db,
    `INSERT INTO courses (title, description, teacher_id, scheduled_at, cover_image, status, cache_key)
     VALUES (?, ?, ?, ?, ?, 'scheduled', ?)`,
    [data.title, data.description, data.teacherId, data.scheduledAt, data.coverImage || "📚",
      "course_" + Date.now()]);
  saveDB();
  const rows = runSQL(db, "SELECT * FROM courses ORDER BY id DESC LIMIT 1");
  return rows[0];
}

export async function enrollCourse(userId: number, courseId: number) {
  const db = await getDB();
  runSQL(db, "INSERT OR IGNORE INTO course_enrollments (user_id, course_id, progress) VALUES (?, ?, 0)", [userId, courseId]);
  runSQL(db, `INSERT OR IGNORE INTO learning_records (user_id, course_id, progress, time_spent, last_position)
    VALUES (?, ?, 0, 0, '00:00:00')`, [userId, courseId]);
  saveDB();
  return true;
}

export async function updateProgress(userId: number, courseId: number, progress: number, position?: string, timeSpent?: number) {
  const db = await getDB();
  runSQL(db, "UPDATE course_enrollments SET progress = ? WHERE user_id = ? AND course_id = ?", [progress, userId, courseId]);
  const params: any[] = [progress];
  let sql = "UPDATE learning_records SET progress = ?";
  if (timeSpent !== undefined) {
    sql += ", time_spent = time_spent + ?";
    params.push(timeSpent);
  }
  if (position) {
    sql += ", last_position = ?";
    params.push(position);
  }
  sql += ", last_accessed = CURRENT_TIMESTAMP WHERE user_id = ? AND course_id = ?";
  params.push(userId, courseId);
  runSQL(db, sql, params);
  saveDB();
  return true;
}

export async function getLearningRecords(userId: number) {
  const db = await getDB();
  return runSQL(db,
    `SELECT lr.*, c.title, c.cover_image, c.status, c.teacher_id, u.name as teacher_name
     FROM learning_records lr JOIN courses c ON lr.course_id = c.id
     LEFT JOIN users u ON c.teacher_id = u.id
     WHERE lr.user_id = ? ORDER BY lr.last_accessed DESC`, [userId]);
}
