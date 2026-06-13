"use client";

import AppLayout from "@/components/AppLayout";
import { useAuthStore, apiFetch } from "@/store/auth";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { User, Settings, LogOut, BookOpen, Clock, Award, TrendingUp, Download, Monitor, Mic, Video, Bell, Moon, Sun } from "lucide-react";

export default function ProfilePage() {
  const { user, logout, updateUser } = useAuthStore();
  const router = useRouter();
  const [records, setRecords] = useState<any[]>([]);
  const [overview, setOverview] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("info");
  const [darkMode, setDarkMode] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");
  const [formName, setFormName] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [rRes, oRes] = await Promise.all([
      apiFetch("/api/learning/records"),
      apiFetch("/api/analytics/overview")
    ]);
    setRecords(rRes.records || []);
    setOverview(oRes.overview);
    setLoading(false);
  };

  useEffect(() => {
    if (user?.name) setFormName(user.name);
  }, [user?.name]);

  const handleSave = async () => {
    if (!formName.trim()) {
      setSaveMsg("姓名不能为空");
      return;
    }
    setSaving(true);
    setSaveMsg("");
    try {
      const res = await apiFetch("/api/user/profile", {
        method: "PUT",
        body: JSON.stringify({ name: formName.trim() })
      });
      if (res.error) throw new Error(res.error);
      if (res.user) updateUser({ name: res.user.name });
      setSaveMsg("保存成功");
      setTimeout(() => setSaveMsg(""), 3000);
    } catch (e: any) {
      setSaveMsg(e.message || "保存失败");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const roleLabel = user?.role === "teacher" ? "教师" : user?.role === "admin" ? "管理员" : "学生";

  const achievements = [
    { icon: "🎓", name: "学习先锋", desc: "完成首门课程", unlocked: true },
    { icon: "🔥", name: "连续学习7天", desc: "保持连续学习一周", unlocked: true },
    { icon: "⭐", name: "互动达人", desc: "单场课堂互动超过30次", unlocked: true },
    { icon: "🏆", name: "满分学员", desc: "测验获得100分", unlocked: false },
    { icon: "👑", name: "全勤模范", desc: "全学期不缺席", unlocked: false },
    { icon: "🚀", name: "进步之星", desc: "月度进步最大", unlocked: false }
  ];

  if (!user) return null;

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-strong p-8 relative overflow-hidden glow-border"
        >
          <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-br from-cyber/30 via-nebula/20 to-transparent" />
          <div className="relative z-10 flex items-start gap-6">
            <div className="w-28 h-28 rounded-2xl bg-gradient-to-br from-cyber to-nebula flex items-center justify-center text-6xl shrink-0 animate-glow-pulse">
              {user.avatar || "👤"}
            </div>
            <div className="flex-1 pt-2">
              <h1 className="text-3xl font-bold">{user.name}</h1>
              <p className="text-slate-400 mt-1 flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-cyber/10 text-cyber text-xs border border-cyber/30">
                  {roleLabel}
                </span>
                <span className="text-sm">{user.email}</span>
              </p>
              <div className="flex items-center gap-6 mt-4">
                <div>
                  <div className="text-2xl font-bold text-gradient">{overview?.enrolled || records.length || 0}</div>
                  <div className="text-xs text-slate-500">学习课程</div>
                </div>
                <div className="w-px h-8 bg-white/10" />
                <div>
                  <div className="text-2xl font-bold text-gradient">{overview?.totalMinutes || 0}</div>
                  <div className="text-xs text-slate-500">学习时长(分)</div>
                </div>
                <div className="w-px h-8 bg-white/10" />
                <div>
                  <div className="text-2xl font-bold text-gradient">{overview?.streak || 5}</div>
                  <div className="text-xs text-slate-500">连续天数</div>
                </div>
                <div className="w-px h-8 bg-white/10" />
                <div>
                  <div className="text-2xl font-bold text-gradient">{achievements.filter(a => a.unlocked).length}</div>
                  <div className="text-xs text-slate-500">成就徽章</div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="flex items-center gap-2 bg-white/5 rounded-xl p-1.5 w-fit">
          {[
            { id: "info", label: "个人信息", icon: User },
            { id: "learning", label: "学习记录", icon: BookOpen },
            { id: "achievements", label: "成就徽章", icon: Award },
            { id: "settings", label: "系统设置", icon: Settings }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${
                  activeTab === tab.id ? "bg-gradient-to-r from-cyber/20 to-nebula/20 text-cyber" : "text-slate-400 hover:text-white"
                }`}>
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab === "info" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel p-8"
          >
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <User className="text-cyber" size={22} />
              个人信息
            </h2>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="text-sm text-slate-400 block mb-2">姓名</label>
                <input value={formName} onChange={e => setFormName(e.target.value)} className="input-field" />
              </div>
              <div>
                <label className="text-sm text-slate-400 block mb-2">邮箱</label>
                <input defaultValue={user.email} className="input-field" disabled />
              </div>
              <div>
                <label className="text-sm text-slate-400 block mb-2">角色</label>
                <input defaultValue={roleLabel} className="input-field" disabled />
              </div>
              <div>
                <label className="text-sm text-slate-400 block mb-2">注册时间</label>
                <input defaultValue={new Date(user.created_at).toLocaleDateString("zh-CN")} className="input-field" disabled />
              </div>
              <div className="col-span-2">
                <label className="text-sm text-slate-400 block mb-2">个人简介</label>
                <textarea rows={4} defaultValue={`${roleLabel}用户，热爱学习与探索元宇宙世界。`} className="input-field" />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 mt-8">
              {saveMsg && (
                <span className={`text-sm ${saveMsg.includes("成功") ? "text-aurora" : "text-red-400"}`}>{saveMsg}</span>
              )}
              <button onClick={() => setFormName(user?.name || "")} className="btn-secondary">取消</button>
              <button onClick={handleSave} disabled={saving} className="btn-primary disabled:opacity-50">
                {saving ? "保存中..." : "保存更改"}
              </button>
            </div>
          </motion.div>
        )}

        {activeTab === "learning" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel p-8"
          >
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <Clock className="text-cyber" size={22} />
              学习记录
            </h2>
            {records.length === 0 ? (
              <div className="text-center py-16 text-slate-500">
                <div className="text-5xl mb-4">📖</div>
                <p>暂无学习记录</p>
              </div>
            ) : (
              <div className="space-y-3">
                {records.map((r, i) => (
                  <div key={i} className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-nebula/30 to-cyber/30 flex items-center justify-center text-2xl shrink-0">
                      {r.cover_image || "📚"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold truncate">{r.title}</h4>
                      <div className="flex items-center gap-4 mt-1 text-xs text-slate-500">
                        <span className="flex items-center gap-1"><Clock size={12} /> 已学 {Math.floor(r.time_spent / 60)} 分钟</span>
                        <span className="flex items-center gap-1"><TrendingUp size={12} /> 上次：{new Date(r.last_accessed).toLocaleDateString("zh-CN")}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="w-24 h-1.5 bg-white/10 rounded-full overflow-hidden mb-1">
                        <div className="h-full bg-gradient-to-r from-cyber to-nebula" style={{ width: `${r.progress}%` }} />
                      </div>
                      <span className="text-xs text-cyber">{Math.round(r.progress)}%</span>
                    </div>
                    <button onClick={() => router.push(`/classroom/${r.course_id}`)}
                      className="btn-secondary !py-2 !px-4 text-sm">
                      继续学习
                    </button>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === "achievements" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel p-8"
          >
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <Award className="text-cyber" size={22} />
              成就徽章
            </h2>
            <div className="grid grid-cols-3 gap-5">
              {achievements.map((a, i) => (
                <motion.div key={i}
                  whileHover={{ scale: 1.03 }}
                  className={`glass-panel p-6 text-center ${
                    a.unlocked ? "" : "opacity-40 grayscale"
                  }`}>
                  <div className={`w-20 h-20 mx-auto mb-4 rounded-2xl flex items-center justify-center text-4xl ${
                    a.unlocked ? "bg-gradient-to-br from-cyber/20 to-nebula/20 animate-glow-pulse" : "bg-white/5"
                  }`}>
                    {a.icon}
                  </div>
                  <h3 className="font-semibold mb-1">{a.name}</h3>
                  <p className="text-xs text-slate-500">{a.desc}</p>
                  {a.unlocked && (
                    <div className="mt-3 text-xs text-aurora flex items-center justify-center gap-1">
                      <Award size={12} /> 已解锁
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === "settings" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="glass-panel p-6">
              <h3 className="font-semibold mb-5 flex items-center gap-2">
                <Monitor className="text-cyber" size={20} />
                音视频设置
              </h3>
              <div className="space-y-5">
                <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
                  <div className="flex items-center gap-3">
                    <Mic size={20} className="text-slate-400" />
                    <div>
                      <p className="font-medium">麦克风</p>
                      <p className="text-xs text-slate-500">默认麦克风设备</p>
                    </div>
                  </div>
                  <select className="input-field !w-48 !py-2">
                    <option>默认麦克风</option>
                  </select>
                </div>
                <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
                  <div className="flex items-center gap-3">
                    <Video size={20} className="text-slate-400" />
                    <div>
                      <p className="font-medium">摄像头</p>
                      <p className="text-xs text-slate-500">默认摄像头设备</p>
                    </div>
                  </div>
                  <select className="input-field !w-48 !py-2">
                    <option>默认摄像头</option>
                  </select>
                </div>
                <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
                  <div className="flex items-center gap-3">
                    <Download size={20} className="text-slate-400" />
                    <div>
                      <p className="font-medium">扬声器</p>
                      <p className="text-xs text-slate-500">默认音频输出设备</p>
                    </div>
                  </div>
                  <select className="input-field !w-48 !py-2">
                    <option>默认扬声器</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="glass-panel p-6">
              <h3 className="font-semibold mb-5 flex items-center gap-2">
                <Settings className="text-cyber" size={20} />
                通用设置
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
                  <div className="flex items-center gap-3">
                    {darkMode ? <Moon size={20} className="text-nebula" /> : <Sun size={20} className="text-yellow-400" />}
                    <div>
                      <p className="font-medium">深色模式</p>
                      <p className="text-xs text-slate-500">使用深色主题界面</p>
                    </div>
                  </div>
                  <button onClick={() => setDarkMode(!darkMode)}
                    className={`w-14 h-7 rounded-full transition-all relative ${
                      darkMode ? "bg-cyber" : "bg-slate-600"
                    }`}>
                    <div className={`w-5 h-5 rounded-full bg-white absolute top-1 transition-all ${
                      darkMode ? "left-8" : "left-1"
                    }`} />
                  </button>
                </div>
                <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
                  <div className="flex items-center gap-3">
                    <Bell size={20} className="text-aurora" />
                    <div>
                      <p className="font-medium">消息通知</p>
                      <p className="text-xs text-slate-500">接收课程提醒和消息</p>
                    </div>
                  </div>
                  <button onClick={() => setNotifications(!notifications)}
                    className={`w-14 h-7 rounded-full transition-all relative ${
                      notifications ? "bg-cyber" : "bg-slate-600"
                    }`}>
                    <div className={`w-5 h-5 rounded-full bg-white absolute top-1 transition-all ${
                      notifications ? "left-8" : "left-1"
                    }`} />
                  </button>
                </div>
              </div>
            </div>

            <div className="glass-panel p-6">
              <h3 className="font-semibold mb-5 flex items-center gap-2 text-red-400">
                <LogOut className="text-red-400" size={20} />
                账号操作
              </h3>
              <div className="flex justify-between items-center p-4 rounded-xl bg-red-500/5 border border-red-500/20">
                <div>
                  <p className="font-medium text-red-400">退出登录</p>
                  <p className="text-xs text-slate-500">安全退出当前账号</p>
                </div>
                <button onClick={handleLogout} className="bg-red-500 hover:bg-red-600 text-white px-6 py-2.5 rounded-lg transition-all">
                  退出登录
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
