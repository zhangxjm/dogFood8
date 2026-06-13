import { getDB, saveDB, nextId } from "./index";

export async function getQuizzesByCourse(courseId: number) {
  const db = getDB();
  return db.quizzes.filter((q: any) => q.course_id === courseId);
}

export async function getQuizDetail(quizId: number) {
  const db = getDB();
  const quiz = db.quizzes.find((q: any) => q.id === quizId);
  if (!quiz) return null;
  const questions = db.questions
    .filter((q: any) => q.quiz_id === quizId)
    .sort((a: any, b: any) => a.order_num - b.order_num)
    .map((q: any) => ({ ...q, options: q.options ? JSON.parse(q.options) : [], answer: undefined }));
  return { ...quiz, questions };
}

export async function createQuiz(data: { courseId: number; title: string; duration: number; questions: any[] }) {
  const db = getDB();
  const quizId = nextId("quizzes");
  db.quizzes.push({ id: quizId, course_id: data.courseId, title: data.title, duration: data.duration, created_at: new Date().toISOString() });
  data.questions.forEach((q, idx) => {
    db.questions.push({
      id: nextId("questions"), quiz_id: quizId, content: q.content, type: q.type,
      options: JSON.stringify(q.options || []), answer: q.answer, order_num: idx
    });
  });
  saveDB();
  return { id: quizId };
}

export async function submitAnswers(quizId: number, userId: number, answers: Record<number, string>, timeSpent: number) {
  const db = getDB();
  const questions = db.questions.filter((q: any) => q.quiz_id === quizId);
  let score = 0;
  for (const q of questions) {
    const userAns = answers[q.id] || "";
    const correct = q.answer.split(",").sort().join(",") === userAns.split(",").sort().join(",");
    if (correct) score += 100 / questions.length;
  }
  db.quiz_answers.push({
    id: nextId("quiz_answers"), quiz_id: quizId, user_id: userId,
    answers: JSON.stringify(answers), score: Math.round(score * 10) / 10,
    time_spent: timeSpent, submitted_at: new Date().toISOString()
  });
  saveDB();
  return { score: Math.round(score * 10) / 10, total: questions.length };
}

export async function getQuizStats(quizId: number) {
  const db = getDB();
  const answers = db.quiz_answers
    .filter((a: any) => a.quiz_id === quizId)
    .map((a: any) => {
      const user = db.users.find((u: any) => u.id === a.user_id);
      return { ...a, name: user?.name || "", avatar: user?.avatar || "" };
    });
  const avgScore = answers.length > 0 ? answers.reduce((s: number, a: any) => s + a.score, 0) / answers.length : 0;
  return { submissions: answers.length, avgScore: Math.round(avgScore * 10) / 10, maxScore: answers.length > 0 ? Math.max(...answers.map((a: any) => a.score)) : 0, results: answers };
}
