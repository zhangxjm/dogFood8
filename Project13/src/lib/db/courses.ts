import { getDB, saveDB, nextId } from "./index";

export async function getCourses(filter: { status?: string; userId?: number } = {}) {
  const db = getDB();
  let courses = db.courses.map((c: any) => {
    const teacher = db.users.find((u: any) => u.id === c.teacher_id);
    const enrollmentCount = db.course_enrollments.filter((e: any) => e.course_id === c.id).length;
    return { ...c, teacher_name: teacher?.name || "", teacher_avatar: teacher?.avatar || "", enrollment_count: enrollmentCount };
  });
  if (filter.status) courses = courses.filter((c: any) => c.status === filter.status);
  if (filter.userId) {
    courses = courses.map((c: any) => {
      const enrollment = db.course_enrollments.find((e: any) => e.user_id === filter.userId && e.course_id === c.id);
      return { ...c, user_progress: enrollment?.progress || 0, enrolled: !!enrollment };
    });
  }
  return courses;
}

export async function getCourseById(id: number, userId?: number) {
  const db = getDB();
  const course = db.courses.find((c: any) => c.id === id);
  if (!course) return null;
  const teacher = db.users.find((u: any) => u.id === course.teacher_id);
  const students = db.course_enrollments
    .filter((e: any) => e.course_id === id)
    .map((e: any) => {
      const u = db.users.find((u: any) => u.id === e.user_id);
      return u ? { id: u.id, name: u.name, avatar: u.avatar, progress: e.progress } : null;
    }).filter(Boolean);
  const quizzes = db.quizzes.filter((q: any) => q.course_id === id);
  let userProgress = 0, enrolled = false;
  if (userId) {
    const enrollment = db.course_enrollments.find((e: any) => e.user_id === userId && e.course_id === id);
    userProgress = enrollment?.progress || 0;
    enrolled = !!enrollment;
  }
  return { ...course, teacher_name: teacher?.name || "", teacher_avatar: teacher?.avatar || "", students, quizzes, user_progress: userProgress, enrolled };
}

export async function createCourse(data: { title: string; description: string; teacherId: number; scheduledAt: string; coverImage?: string }) {
  const db = getDB();
  const id = nextId("courses");
  const course = {
    id, title: data.title, description: data.description, teacher_id: data.teacherId,
    status: "scheduled", scheduled_at: data.scheduledAt, cover_image: data.coverImage || "📚",
    cache_key: "course_" + Date.now(), created_at: new Date().toISOString(), updated_at: new Date().toISOString()
  };
  db.courses.push(course);
  saveDB();
  return course;
}

export async function enrollCourse(userId: number, courseId: number) {
  const db = getDB();
  const exists = db.course_enrollments.find((e: any) => e.user_id === userId && e.course_id === courseId);
  if (!exists) {
    db.course_enrollments.push({ id: nextId("course_enrollments"), user_id: userId, course_id: courseId, progress: 0, enrolled_at: new Date().toISOString() });
  }
  const lrExists = db.learning_records.find((r: any) => r.user_id === userId && r.course_id === courseId);
  if (!lrExists) {
    db.learning_records.push({ id: nextId("learning_records"), user_id: userId, course_id: courseId, progress: 0, time_spent: 0, last_position: "00:00:00", last_accessed: new Date().toISOString() });
  }
  saveDB();
  return true;
}

export async function updateProgress(userId: number, courseId: number, progress: number, position?: string, timeSpent?: number) {
  const db = getDB();
  const enrollment = db.course_enrollments.find((e: any) => e.user_id === userId && e.course_id === courseId);
  if (enrollment) enrollment.progress = progress;
  const record = db.learning_records.find((r: any) => r.user_id === userId && r.course_id === courseId);
  if (record) {
    record.progress = progress;
    if (timeSpent) record.time_spent += timeSpent;
    if (position) record.last_position = position;
    record.last_accessed = new Date().toISOString();
  }
  saveDB();
  return true;
}

export async function getLearningRecords(userId: number) {
  const db = getDB();
  return db.learning_records
    .filter((r: any) => r.user_id === userId)
    .map((r: any) => {
      const course = db.courses.find((c: any) => c.id === r.course_id);
      const teacher = course ? db.users.find((u: any) => u.id === course.teacher_id) : null;
      return { ...r, title: course?.title || "", cover_image: course?.cover_image || "", status: course?.status || "", teacher_name: teacher?.name || "" };
    })
    .sort((a: any, b: any) => new Date(b.last_accessed).getTime() - new Date(a.last_accessed).getTime());
}
