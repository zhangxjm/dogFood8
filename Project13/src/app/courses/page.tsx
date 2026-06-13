"use client";

import AppLayout from "@/components/AppLayout";
import { useAuthStore, apiFetch } from "@/store/auth";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Plus, Download, Check, Clock, Users, TrendingUp, Calendar, Filter, Search, Wifi, WifiOff, BookOpen } from "lucide-react";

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
  cache_key?: string;
}

export default function CoursesPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [records, setRecords] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [cachedCourses, setCachedCourses] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    const cached = JSON.parse(localStorage.getItem("cached_courses") || "[]");
    setCachedCourses(cached);
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [cRes, rRes] = await Promise.all([
      apiFetch("/api/courses"),
      apiFetch("/api/learning/records")
    ]);
    setCourses(cRes.courses || []);
    setRecords(rRes.records || []);
    setLoading(false);
  };

  const statusLabel = (s: string) => {
    const map: Record<string, { text: string; cls: string }> = {
      live: { text: "正在直播", cls: "bg-aurora/20 text-aurora border-aurora/30" },
      scheduled: { text: "即将开始", cls: "bg-nebula/20 text-nebula border-nebula/30" },
      ended: { text: "已结束", cls: "bg-slate-500/20 text-slate-400 border-slate-500/30" },
      archived: { text: "已归档", cls: "bg-slate-700/20 text-slate-500 border-slate-700/30" }
    };
    return map[s] || { text: s, cls: "" };
  };

  const filteredCourses = courses.filter(c => {
    const matchFilter = filter === "all" || c.status === filter || (filter === "enrolled" && c.enrolled);
    const matchSearch = c.title.toLowerCase().includes(search.toLowerCase()) || c.description.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const toggleCache = (courseId: number) => {
    let newCached: number[];
    if (cachedCourses.includes(courseId)) {
      newCached = cachedCourses.filter(id => id !== courseId);
    } else {
      newCached = [...cachedCourses, courseId];
    }
    setCachedCourses(newCached);
    localStorage.setItem("cached_courses", JSON.stringify(newCached));
    if (newCached.includes(courseId)) {
      const cacheData = {
        timestamp: Date.now(),
        course: courses.find(c => c.id === courseId),
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000
      };
      localStorage.setItem(`course_cache_${courseId}`, JSON.stringify(cacheData));
    } else {
      localStorage.removeItem(`course_cache_${courseId}`);
    }
  };

  const enrollCourse = async (courseId: number) => {
    await apiFetch(`/api/courses/${courseId}/join`, { method: "POST", body: JSON.stringify({}) });
    loadData();
  };

  const createCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const fd = new FormData(form);
    await apiFetch("/api/courses", {
      method: "POST",
      body: JSON.stringify({
        title: fd.get("title"),
        description: fd.get("description"),
        scheduledAt: new Date(Date.now() + 3600000).toISOString(),
        coverImage: "📚"
      })
    });
    setShowCreate(false);
    loadData();
  };

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gradient">课程管理</h1>
            <p className="text-slate-400 mt-1">浏览、管理和离线缓存你的课程</p>
          </div>
          <div className="flex gap-3">
            <div className="relative">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="搜索课程..." className="input-field pl-11 w-64" />
            </div>
            {user?.role === "teacher" && (
              <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
                <Plus size={18} />
                创建课程
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 bg-white/5 rounded-xl p-1.5 w-fit">
          {[
            { id: "all", label: "全部课程" },
            { id: "live", label: "正在直播" },
            { id: "scheduled", label: "即将开始" },
            { id: "ended", label: "已结束" },
            { id: "enrolled", label: "我的课程" }
          ].map(tab => (
            <button key={tab.id} onClick={() => setFilter(tab.id)}
              className={`px-4 py-2 rounded-lg text-sm transition-all ${
                filter === tab.id ? "bg-gradient-to-r from-cyber/20 to-nebula/20 text-cyber" : "text-slate-400 hover:text-white"
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        {records.length > 0 && (
          <div className="glass-panel p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <BookOpen className="text-cyber" size={20} />
              继续学习（断点续学）
            </h3>
            <div className="grid grid-cols-3 gap-4">
              {records.slice(0, 3).map((r, i) => (
                <motion.div key={i}
                  whileHover={{ scale: 1.02 }}
                  onClick={() => router.push(`/classroom/${r.course_id}`)}
                  className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-cyber/10 to-transparent border border-cyber/20 cursor-pointer hover:border-cyber/50 transition-all"
                >
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-nebula/40 to-cyber/40 flex items-center justify-center text-3xl shrink-0">
                    {r.cover_image || "📚"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold truncate">{r.title}</h4>
                    <p className="text-xs text-slate-400 mb-2">上次学习至 {r.last_position || "00:00:00"}</p>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-cyber to-nebula" style={{ width: `${r.progress}%` }} />
                      </div>
                      <span className="text-xs text-cyber">{Math.round(r.progress)}%</span>
                    </div>
                  </div>
                  <Play size={20} className="text-cyber shrink-0" />
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 gap-5">
            {[...Array(4)].map((_, i) => <div key={i} className="h-52 bg-white/5 rounded-xl animate-pulse" />)}
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="glass-panel p-16 text-center">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-xl font-semibold mb-2">暂无课程</h3>
            <p className="text-slate-400">没有找到符合条件的课程</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-5">
            {filteredCourses.map((course) => {
              const status = statusLabel(course.status);
              const isCached = cachedCourses.includes(course.id);
              return (
                <motion.div key={course.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.01 }}
                  className="glass-panel p-6 relative overflow-hidden group"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-cyber/10 to-transparent rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:opacity-100 transition-opacity" />
                  <div className="relative z-10">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-nebula/30 to-cyber/30 flex items-center justify-center text-3xl shrink-0">
                        {course.cover_image || "📚"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start gap-2">
                          <h3 className="font-semibold text-lg truncate flex-1">{course.title}</h3>
                          <span className={`text-xs px-2.5 py-0.5 rounded-full border shrink-0 ${status.cls}`}>
                            {status.text}
                          </span>
                        </div>
                        <p className="text-sm text-slate-400 mt-1 line-clamp-2">{course.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-slate-500 mb-4">
                      <span className="flex items-center gap-1"><Users size={12} /> {course.enrollment_count} 人</span>
                      <span className="flex items-center gap-1"><Calendar size={12} /> 讲师：{course.teacher_name}</span>
                      {isCached && <span className="flex items-center gap-1 text-aurora"><WifiOff size={12} /> 已缓存</span>}
                    </div>

                    {course.user_progress > 0 && (
                      <div className="mb-4">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-slate-400">学习进度</span>
                          <span className="text-cyber">{Math.round(course.user_progress)}%</span>
                        </div>
                        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-cyber to-nebula transition-all" style={{ width: `${course.user_progress}%` }} />
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2">
                      {course.status === "live" && (
                        <button onClick={() => router.push(`/classroom/${course.id}`)}
                          className="btn-primary flex-1 flex items-center justify-center gap-2">
                          <Play size={16} /> 进入课堂
                        </button>
                      )}
                      {!course.enrolled && course.status !== "live" && (
                        <button onClick={() => enrollCourse(course.id)}
                          className="btn-secondary flex-1 flex items-center justify-center gap-2">
                          <Plus size={16} /> 报名课程
                        </button>
                      )}
                      {course.enrolled && course.status !== "live" && (
                        <button onClick={() => router.push(`/classroom/${course.id}`)}
                          className="btn-secondary flex-1 flex items-center justify-center gap-2">
                          <TrendingUp size={16} /> 继续学习
                        </button>
                      )}
                      <button onClick={() => toggleCache(course.id)}
                        className={`w-12 h-10 rounded-lg flex items-center justify-center transition-all ${
                          isCached ? "bg-aurora/20 text-aurora border border-aurora/30" : "bg-white/5 text-slate-400 hover:text-white"
                        }`}
                        title={isCached ? "删除离线缓存" : "离线缓存课程"}
                      >
                        {isCached ? <Check size={18} /> : <Download size={18} />}
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        <AnimatePresence>
          {showCreate && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setShowCreate(false)}
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="glass-strong p-8 w-full max-w-lg glow-border"
                onClick={e => e.stopPropagation()}
              >
                <h2 className="text-2xl font-bold text-gradient mb-6">创建新课程</h2>
                <form onSubmit={createCourse} className="space-y-5">
                  <div>
                    <label className="text-sm text-slate-400 block mb-2">课程名称</label>
                    <input name="title" className="input-field" placeholder="请输入课程名称" required />
                  </div>
                  <div>
                    <label className="text-sm text-slate-400 block mb-2">课程描述</label>
                    <textarea name="description" rows={4} className="input-field" placeholder="请输入课程描述" required />
                  </div>
                  <div className="flex gap-3 justify-end pt-4">
                    <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">取消</button>
                    <button type="submit" className="btn-primary">创建课程</button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}
