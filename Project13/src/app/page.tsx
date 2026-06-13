"use client";

import AppLayout from "@/components/AppLayout";
import { useAuthStore, apiFetch } from "@/store/auth";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Play, Users, Clock, Zap, TrendingUp, Calendar, ChevronRight, Sparkles, Globe, Wifi } from "lucide-react";

interface Course {
  id: number;
  title: string;
  description: string;
  status: string;
  cover_image: string;
  teacher_name: string;
  scheduled_at: string;
  enrollment_count: number;
  user_progress: number;
  enrolled: boolean;
}

export default function HomePage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [overview, setOverview] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [cRes, oRes] = await Promise.all([
      apiFetch("/api/courses"),
      apiFetch("/api/analytics/overview")
    ]);
    setCourses(cRes.courses || []);
    setOverview(oRes.overview);
    setLoading(false);
  };

  const statusLabel = (s: string) => {
    const map: Record<string, { text: string; cls: string }> = {
      live: { text: "正在直播", cls: "bg-aurora/20 text-aurora border-aurora/30" },
      scheduled: { text: "即将开始", cls: "bg-nebula/20 text-nebula border-nebula/30" },
      ended: { text: "已结束", cls: "bg-slate-500/20 text-slate-400 border-slate-500/30" },
      draft: { text: "草稿", cls: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" }
    };
    return map[s] || { text: s, cls: "" };
  };

  const studentStats = overview && user?.role === "student" ? [
    { label: "已报名课程", value: overview.enrolled || 0, icon: "📚", color: "from-cyber/30 to-cyber/10" },
    { label: "学习总时长(分)", value: overview.totalMinutes || 0, icon: "⏱️", color: "from-nebula/30 to-nebula/10" },
    { label: "已完成课程", value: overview.completed || 0, icon: "🎯", color: "from-aurora/30 to-aurora/10" },
    { label: "连续学习", value: overview.streak || 0, suffix: "天", icon: "🔥", color: "from-orange-500/30 to-orange-500/10" }
  ] : overview && user?.role === "teacher" ? [
    { label: "我的课程", value: overview.myCourses || 0, icon: "📚", color: "from-cyber/30 to-cyber/10" },
    { label: "学生总数", value: overview.totalStudents || 0, icon: "👥", color: "from-nebula/30 to-nebula/10" },
    { label: "进行中课堂", value: overview.liveSessions || 0, icon: "🎬", color: "from-aurora/30 to-aurora/10" },
    { label: "平均进度", value: overview.avgProgress || 0, suffix: "%", icon: "📈", color: "from-orange-500/30 to-orange-500/10" }
  ] : [];

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto space-y-8">
        <section className="relative overflow-hidden rounded-3xl glass-strong p-10 glow-border">
          <div className="absolute top-0 right-0 w-96 h-96 bg-cyber/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-nebula/20 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4" />
          <div className="relative z-10 flex items-center justify-between">
            <div className="max-w-2xl">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="space-y-4"
              >
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyber/10 border border-cyber/30 text-cyber text-sm">
                  <Sparkles size={16} />
                  <span>欢迎回到元宇宙课堂，{user?.name}！</span>
                </div>
                <h1 className="text-5xl font-bold leading-tight">
                  <span className="text-gradient">沉浸式虚拟教育</span>
                  <br />
                  <span className="text-white">重新定义学习体验</span>
                </h1>
                <p className="text-lg text-slate-400 leading-relaxed">
                  基于 WebRTC 实时音视频与 3D 虚拟空间技术，支持百人级同步互动，
                  让每一堂课都充满沉浸感与参与感。
                </p>
                <div className="flex gap-4 pt-4">
                  <button onClick={() => {
                    const live = courses.find(c => c.status === "live");
                    if (live) router.push(`/classroom/${live.id}`);
                    else router.push("/courses");
                  }} className="btn-primary flex items-center gap-2 text-base">
                    <Play size={20} />
                    进入课堂
                  </button>
                  <button onClick={() => router.push("/analytics")} className="btn-secondary flex items-center gap-2 text-base">
                    <TrendingUp size={20} />
                    查看数据
                  </button>
                </div>
              </motion.div>
            </div>
            <div className="hidden lg:block w-72 h-72 relative">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, ease: "linear", repeat: Infinity }}
                className="absolute inset-0 rounded-full border border-cyber/20"
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 15, ease: "linear", repeat: Infinity }}
                className="absolute inset-8 rounded-full border border-nebula/20"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-cyber to-nebula flex items-center justify-center text-6xl animate-glow-pulse">
                  🌌
                </div>
              </div>
            </div>
          </div>
        </section>

        {overview && (
          <section className="grid grid-cols-4 gap-5">
            {studentStats.map((s, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i }}
                className={`glass-panel p-6 bg-gradient-to-br ${s.color}`}>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-3xl">{s.icon}</span>
                  <span className="text-xs text-slate-400">{s.label}</span>
                </div>
                <div className="text-4xl font-bold text-gradient">
                  {s.value}{s.suffix || ""}
                </div>
              </motion.div>
            ))}
          </section>
        )}

        <section className="grid grid-cols-3 gap-5">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-panel p-6 col-span-2"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Calendar className="text-cyber" size={22} />
                近期课程
              </h2>
              <button onClick={() => router.push("/courses")} className="text-sm text-cyber hover:underline flex items-center gap-1">
                查看全部 <ChevronRight size={16} />
              </button>
            </div>
            <div className="space-y-4">
              {loading ? (
                [...Array(3)].map((_, i) => <div key={i} className="h-24 bg-white/5 rounded-lg animate-pulse" />)
              ) : courses.length === 0 ? (
                <div className="text-center py-12 text-slate-500">暂无课程</div>
              ) : courses.slice(0, 4).map((course) => {
                const status = statusLabel(course.status);
                return (
                  <motion.div key={course.id}
                    whileHover={{ scale: 1.01 }}
                    onClick={() => router.push(course.status === "live" ? `/classroom/${course.id}` : `/courses/${course.id}`)}
                    className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all cursor-pointer border border-white/5 hover:border-cyber/30"
                  >
                    <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-nebula/30 to-cyber/30 flex items-center justify-center text-3xl shrink-0">
                      {course.cover_image || "📚"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold truncate">{course.title}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full border ${status.cls}`}>
                          {status.text}
                        </span>
                      </div>
                      <p className="text-sm text-slate-400 truncate">{course.description}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                        <span className="flex items-center gap-1"><Users size={12} /> {course.enrollment_count} 人学习</span>
                        <span className="flex items-center gap-1"><Clock size={12} /> 讲师：{course.teacher_name}</span>
                        {course.user_progress > 0 && (
                          <span className="flex items-center gap-1"><TrendingUp size={12} /> {Math.round(course.user_progress)}%</span>
                        )}
                      </div>
                    </div>
                    <div className="shrink-0">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        course.status === "live" ? "bg-aurora/20 text-aurora animate-pulse" : "bg-cyber/10 text-cyber"
                      }`}>
                        <Play size={18} />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          <div className="space-y-5">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-panel p-6"
            >
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Zap className="text-cyber" size={22} />
                快速入口
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: "🎬", label: "虚拟教室", path: "/classroom" },
                  { icon: "✏️", label: "电子白板", path: "/tools" },
                  { icon: "❓", label: "在线答题", path: "/quiz/1" },
                  { icon: "📊", label: "数据分析", path: "/analytics" }
                ].map((item, i) => (
                  <button key={i} onClick={() => router.push(item.path)}
                    className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white/5 hover:bg-gradient-to-br hover:from-cyber/20 hover:to-nebula/20 border border-white/5 hover:border-cyber/30 transition-all">
                    <span className="text-2xl">{item.icon}</span>
                    <span className="text-sm">{item.label}</span>
                  </button>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="glass-panel p-6"
            >
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Globe className="text-cyber" size={22} />
                边缘节点状态
              </h2>
              <div className="space-y-3">
                {[
                  { name: "亚太节点 (东京)", ping: "12ms", load: 35 },
                  { name: "北美节点 (弗吉尼亚)", ping: "45ms", load: 52 },
                  { name: "欧洲节点 (法兰克福)", ping: "38ms", load: 28 }
                ].map((n, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Wifi size={14} className="text-aurora" />
                    <div className="flex-1">
                      <div className="flex justify-between text-sm mb-1">
                        <span>{n.name}</span>
                        <span className="text-cyber">{n.ping}</span>
                      </div>
                      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-cyber to-nebula" style={{ width: `${n.load}%` }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-500 mt-4 pt-3 border-t border-white/5">
                采用 Upstash 全球边缘缓存，优化访问延迟
              </p>
            </motion.div>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
