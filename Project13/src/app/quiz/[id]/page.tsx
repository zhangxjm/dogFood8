"use client";

import AppLayout from "@/components/AppLayout";
import { useAuthStore, apiFetch } from "@/store/auth";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from "recharts";
import { Clock, CheckCircle2, BarChart3, Award, TrendingUp, Target, Zap, Brain } from "lucide-react";

export default function QuizPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const quizId = params?.id ? parseInt(params.id as string) : 1;
  const [quiz, setQuiz] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [timeLeft, setTimeLeft] = useState(300);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    loadQuiz();
  }, [quizId]);

  useEffect(() => {
    if (!started || submitted || timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(timer);
  }, [started, submitted, timeLeft]);

  useEffect(() => {
    if (timeLeft <= 0 && started && !submitted) handleSubmit();
  }, [timeLeft]);

  const loadQuiz = async () => {
    const res = await apiFetch(`/api/quiz/${quizId}`);
    setQuiz(res.quiz);
  };

  const handleAnswer = (questionId: number, val: string, isMultiple: boolean) => {
    if (isMultiple) {
      const current = answers[questionId]?.split(",").filter(Boolean) || [];
      const newValue = current.includes(val)
        ? current.filter((v: string) => v !== val).join(",")
        : [...current, val].join(",");
      setAnswers({ ...answers, [questionId]: newValue });
    } else {
      setAnswers({ ...answers, [questionId]: val });
    }
  };

  const handleSubmit = async () => {
    const timeSpent = (quiz?.duration || 300) - timeLeft;
    const res = await apiFetch(`/api/quiz/${quizId}`, {
      method: "POST",
      body: JSON.stringify({ answers, timeSpent })
    });
    setResult(res.result);
    const statsRes = await apiFetch(`/api/quiz/${quizId}`, {
      method: "POST",
      body: JSON.stringify({ action: "stats" })
    });
    setStats(statsRes.stats);
    setSubmitted(true);
  };

  if (!quiz) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin w-10 h-10 border-2 border-cyber border-t-transparent rounded-full" />
        </div>
      </AppLayout>
    );
  }

  const questions = quiz.questions || [];
  const current = questions[currentIdx];
  const isMultiple = current?.type === "multiple";

  const fmtTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  const timeProgress = (timeLeft / (quiz.duration || 300)) * 100;
  const timeColor = timeLeft > 60 ? "#00F0FF" : timeLeft > 30 ? "#F59E0B" : "#EF4444";

  const trendedData = [
    { name: "第1题", 正确率: 85, 你: currentIdx >= 0 ? (answers[questions[0]?.id] ? 100 : 0) : 0 },
    { name: "第2题", 正确率: 72, 你: currentIdx >= 1 ? (answers[questions[1]?.id] ? 100 : 0) : 0 },
    { name: "第3题", 正确率: 45, 你: currentIdx >= 2 ? (answers[questions[2]?.id] ? 100 : 0) : 0 },
    { name: "第4题", 正确率: 90, 你: currentIdx >= 3 ? (answers[questions[3]?.id] ? 100 : 0) : 0 }
  ];

  const pieData = [
    { name: "已提交", value: stats?.submissions || 12 },
    { name: "未提交", value: Math.max(0, 30 - (stats?.submissions || 12)) }
  ];
  const COLORS = ["#00F0FF", "#1E293B"];

  if (!started) {
    return (
      <AppLayout>
        <div className="max-w-2xl mx-auto pt-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-strong p-10 text-center glow-border"
          >
            <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-cyber to-nebula flex items-center justify-center text-5xl">
              <Brain className="text-deepspace" size={48} />
            </div>
            <h1 className="text-3xl font-bold text-gradient mb-2">{quiz.title}</h1>
            <p className="text-slate-400 mb-6">共 {questions.length} 道题目，限时 {Math.floor(quiz.duration / 60)} 分钟</p>
            <div className="glass-panel p-5 mb-8 text-left space-y-3">
              <div className="flex items-center gap-3 text-slate-300">
                <Clock size={18} className="text-cyber" />
                <span>答题时间：{Math.floor(quiz.duration / 60)} 分钟</span>
              </div>
              <div className="flex items-center gap-3 text-slate-300">
                <Target size={18} className="text-nebula" />
                <span>题目数量：{questions.length} 题</span>
              </div>
              <div className="flex items-center gap-3 text-slate-300">
                <Zap size={18} className="text-yellow-400" />
                <span>题型包含：单选、多选、判断</span>
              </div>
              <div className="flex items-center gap-3 text-slate-300">
                <CheckCircle2 size={18} className="text-aurora" />
                <span>提交后立即显示成绩和解析</span>
              </div>
            </div>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setStarted(true)} className="btn-primary text-lg px-10 py-4">
                开始答题
              </button>
              <button onClick={() => router.push("/")} className="btn-secondary text-lg px-10 py-4">
                返回大厅
              </button>
            </div>
          </motion.div>
        </div>
      </AppLayout>
    );
  }

  if (submitted) {
    return (
      <AppLayout>
        <div className="max-w-5xl mx-auto space-y-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-strong p-10 text-center glow-border"
          >
            <div className={`w-28 h-28 mx-auto mb-6 rounded-full flex items-center justify-center ${
              result?.score >= 80 ? "bg-gradient-to-br from-aurora to-cyber" :
              result?.score >= 60 ? "bg-gradient-to-br from-yellow-400 to-orange-500" :
              "bg-gradient-to-br from-red-400 to-red-600"
            } animate-glow-pulse`}>
              <Award size={56} className="text-deepspace" />
            </div>
            <h1 className="text-4xl font-bold mb-2">
              {result?.score >= 80 ? "🎉 优秀！" : result?.score >= 60 ? "👍 良好！" : "💪 继续加油！"}
            </h1>
            <div className="text-6xl font-bold text-gradient my-6">{result?.score || 0} 分</div>
            <p className="text-slate-400">答对 {Math.round((result?.score || 0) / 100 * (result?.total || 0))} / {result?.total || 0} 题 · 用时 {fmtTime((quiz.duration || 300) - timeLeft)}</p>
          </motion.div>

          <div className="grid grid-cols-3 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-panel p-6"
            >
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <TrendingUp className="text-cyber" size={20} />
                班级正确率趋势
              </h3>
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={trendedData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip contentStyle={{ background: "#1E293B", border: "1px solid #00F0FF33", borderRadius: "8px" }} />
                  <Line type="monotone" dataKey="正确率" stroke="#00F0FF" strokeWidth={2} dot={{ fill: "#00F0FF" }} />
                  <Line type="monotone" dataKey="你" stroke="#8B5CF6" strokeWidth={2} dot={{ fill: "#8B5CF6" }} strokeDasharray="5 5" />
                </LineChart>
              </ResponsiveContainer>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-panel p-6"
            >
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <BarChart3 className="text-nebula" size={20} />
                提交情况
              </h3>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} dataKey="value" stroke="none">
                    {pieData.map((entry, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#1E293B", border: "none", borderRadius: "8px" }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-6 text-sm mt-2">
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-cyber" /> 已提交 {stats?.submissions || 0}</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-slate-700" /> 未提交 {Math.max(0, 30 - (stats?.submissions || 0))}</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-panel p-6"
            >
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <BarChart3 className="text-aurora" size={20} />
                成绩分布
              </h3>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={[
                  { range: "0-59", count: 2 },
                  { range: "60-79", count: 5 },
                  { range: "80-89", count: 8 },
                  { range: "90-100", count: 3 }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="range" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip contentStyle={{ background: "#1E293B", border: "none", borderRadius: "8px" }} />
                  <Bar dataKey="count" fill="#10B981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>
          </div>

          {stats?.results && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="glass-panel p-6"
            >
              <h3 className="font-semibold mb-4">答题排行榜</h3>
              <div className="space-y-2">
                {stats.results.slice(0, 10).map((a: any, i: number) => (
                  <div key={i} className={`flex items-center gap-4 p-3 rounded-lg ${
                    i === 0 ? "bg-gradient-to-r from-yellow-500/20 to-transparent" :
                    i === 1 ? "bg-gradient-to-r from-slate-400/20 to-transparent" :
                    i === 2 ? "bg-gradient-to-r from-orange-600/20 to-transparent" :
                    "bg-white/5"
                  }`}>
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                      i < 3 ? "bg-gradient-to-br from-cyber to-nebula text-deepspace" : "bg-white/10 text-slate-400"
                    }`}>
                      {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1}
                    </span>
                    <span className="text-2xl">{a.avatar}</span>
                    <span className="flex-1 font-medium">{a.name}</span>
                    <span className="text-cyber font-bold">{a.score} 分</span>
                    <span className="text-xs text-slate-500">用时 {fmtTime(a.time_spent)}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          <div className="flex justify-center gap-4">
            <button onClick={() => router.push("/")} className="btn-secondary">返回大厅</button>
            <button onClick={() => router.push("/analytics")} className="btn-primary">查看更多分析</button>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="glass-panel p-5 flex items-center gap-6">
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-400">剩余时间</span>
              <span className="font-mono text-2xl font-bold" style={{ color: timeColor }}>{fmtTime(timeLeft)}</span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full transition-all duration-1000"
                style={{ width: `${timeProgress}%`, backgroundColor: timeColor }} />
            </div>
          </div>
          <div className="text-center px-6 border-l border-white/10">
            <div className="text-3xl font-bold text-gradient">{currentIdx + 1}<span className="text-lg text-slate-500">/{questions.length}</span></div>
            <div className="text-xs text-slate-500">当前进度</div>
          </div>
        </div>

        <motion.div
          key={currentIdx}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          className="glass-strong p-8"
        >
          <div className="flex items-start gap-4 mb-8">
            <span className="w-10 h-10 rounded-full bg-gradient-to-br from-cyber to-nebula flex items-center justify-center font-bold text-deepspace shrink-0">
              {currentIdx + 1}
            </span>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <span className={`text-xs px-3 py-1 rounded-full ${
                  current.type === "single" ? "bg-cyber/20 text-cyber border border-cyber/30" :
                  current.type === "multiple" ? "bg-nebula/20 text-nebula border border-nebula/30" :
                  "bg-aurora/20 text-aurora border border-aurora/30"
                }`}>
                  {current.type === "single" ? "单选题" : current.type === "multiple" ? "多选题" : "判断题"}
                </span>
              </div>
              <h2 className="text-xl font-medium leading-relaxed">{current.content}</h2>
            </div>
          </div>

          <div className="space-y-3">
            {current.options.map((opt: string, i: number) => {
              const label = String.fromCharCode(65 + i);
              const selected = answers[current.id]?.split(",").includes(label);
              return (
                <motion.div
                  key={i}
                  whileHover={{ scale: 1.01 }}
                  onClick={() => handleAnswer(current.id, label, isMultiple)}
                  className={`p-5 rounded-xl border-2 cursor-pointer transition-all ${
                    selected
                      ? "bg-gradient-to-r from-cyber/15 to-nebula/15 border-cyber/50 glow-border"
                      : "bg-white/5 border-transparent hover:border-white/20"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold shrink-0 ${
                      selected ? "bg-cyber text-deepspace" : "bg-white/10 text-slate-400"
                    }`}>
                      {label}
                    </span>
                    <span className="text-lg">{opt}</span>
                    {selected && <CheckCircle2 size={22} className="ml-auto text-cyber" />}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            {questions.map((_: any, i: number) => (
              <button key={i} onClick={() => setCurrentIdx(i)}
                className={`w-10 h-10 rounded-lg font-medium transition-all ${
                  i === currentIdx ? "bg-gradient-to-br from-cyber to-nebula text-deepspace" :
                  answers[questions[i].id] ? "bg-aurora/20 text-aurora border border-aurora/30" :
                  "bg-white/5 text-slate-400 hover:bg-white/10"
                }`}>
                {i + 1}
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <button onClick={() => setCurrentIdx(Math.max(0, currentIdx - 1))}
              disabled={currentIdx === 0}
              className="btn-secondary disabled:opacity-50">
              上一题
            </button>
            {currentIdx < questions.length - 1 ? (
              <button onClick={() => setCurrentIdx(currentIdx + 1)} className="btn-primary">
                下一题
              </button>
            ) : (
              <button onClick={handleSubmit} className="btn-primary">
                提交答卷
              </button>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
