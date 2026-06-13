import { getDB, runSQL, saveDB } from "./index";

export async function getQuizzesByCourse(courseId: number) {
  const db = await getDB();
  return runSQL(db, "SELECT * FROM quizzes WHERE course_id = ?", [courseId]);
}

export async function getQuizDetail(quizId: number) {
  const db = await getDB();
  const quizRows = runSQL(db, "SELECT * FROM quizzes WHERE id = ?", [quizId]);
  if (quizRows.length === 0) return null;
  const quiz = quizRows[0];
  quiz.questions = runSQL(db, "SELECT * FROM questions WHERE quiz_id = ? ORDER BY order_num", [quizId]);
  for (const q of quiz.questions) {
    q.options = q.options ? JSON.parse(q.options) : [];
    delete q.answer;
  }
  return quiz;
}

export async function createQuiz(data: { courseId: number; title: string; duration: number; questions: any[] }) {
  const db = await getDB();
  runSQL(db, "INSERT INTO quizzes (course_id, title, duration) VALUES (?, ?, ?)", [data.courseId, data.title, data.duration]);
  const rows = runSQL(db, "SELECT last_insert_rowid() as id");
  const quizId = rows[0].id;
  data.questions.forEach((q, idx) => {
    runSQL(db, "INSERT INTO questions (quiz_id, content, type, options, answer, order_num) VALUES (?, ?, ?, ?, ?, ?)",
      [quizId, q.content, q.type, JSON.stringify(q.options || []), q.answer, idx]);
  });
  saveDB();
  return { id: quizId };
}

export async function submitAnswers(quizId: number, userId: number, answers: Record<number, string>, timeSpent: number) {
  const db = await getDB();
  const questions = runSQL(db, "SELECT * FROM questions WHERE quiz_id = ? ORDER BY order_num", [quizId]);
  let score = 0;
  for (const q of questions) {
    const userAns = answers[q.id] || "";
    const correct = q.answer.split(",").sort().join(",") === userAns.split(",").sort().join(",");
    if (correct) score += 100 / questions.length;
  }
  runSQL(db, "INSERT INTO quiz_answers (quiz_id, user_id, answers, score, time_spent) VALUES (?, ?, ?, ?, ?)",
    [quizId, userId, JSON.stringify(answers), Math.round(score * 10) / 10, timeSpent]);
  saveDB();
  return { score, total: questions.length };
}

export async function getQuizStats(quizId: number) {
  const db = await getDB();
  const answers = runSQL(db,
    `SELECT qa.*, u.name, u.avatar FROM quiz_answers qa JOIN users u ON qa.user_id = u.id
     WHERE qa.quiz_id = ? ORDER BY qa.submitted_at DESC`, [quizId]);
  const avgScore = answers.length > 0 ? answers.reduce((s: number, a: any) => s + a.score, 0) / answers.length : 0;
  return {
    submissions: answers.length,
    avgScore: Math.round(avgScore * 10) / 10,
    maxScore: answers.length > 0 ? Math.max(...answers.map((a: any) => a.score)) : 0,
    results: answers
  };
}
