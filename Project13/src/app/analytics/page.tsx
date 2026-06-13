"use client";

import AppLayout from "@/components/AppLayout";
import { useAuthStore, apiFetch } from "@/store/auth";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Legend, ComposedChart } from "recharts";
import { BarChart3, TrendingUp, Brain, Eye, MessageSquare, Mic, Users, Clock, Award, Zap, Target, Activity } from "lucide-react";

export default function AnalyticsPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [overview, setOverview] = useState<any>(null);
  const [behaviors, setBehaviors] = useState<any[]>([]);
  const [aiReport, setAiReport] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [oRes, bRes, rRes] = await Promise.all([
      apiFetch("/api/analytics/overview"),
      apiFetch("/api/analytics/behavior"),
      apiFetch("/api/analytics/ai-report/1")
    ]);
    setOverview(oRes.overview);
    setBehaviors(bRes.behaviors || []);
    setAiReport(rRes.report);
    setLoading(false);
  };

  const weeklyData = [
    { name: "周一", 学习时长: 45, 互动次数: 12, 专注度: 78 },
    { name: "周二", 学习时长: 62, 互动次数: 18, 专注度: 85 },
    { name: "周三", 学习时长: 38, 互动次数: 8, 专注度: 72 },
    { name: "周四", 学习时长: 75, 互动次数: 24, 专注度: 92 },
    { name: "周五", 学习时长: 55, 互动次数: 15, 专注度: 81 },
    { name: "周六", 学习时长: 90, 互动次数: 30, 专注度: 88 },
    { name: "周日", 学习时长: 48, 互动次数: 10, 专注度: 75 }
  ];

  const behaviorTypeData = [
    { name: "发言", value: behaviors.filter(b => b.behavior_type === "speak").length || 15, color: "#00F0FF" },
    { name: "聊天", value: behaviors.filter(b => b.behavior_type === "chat").length || 28, color: "#8B5CF6" },
    { name: "举手", value: behaviors.filter(b => b.behavior_type === "raise_hand").length || 8, color: "#10B981" },
    { name: "专注", value: behaviors.filter(b => b.behavior_type === "focus").length || 45, color: "#F59E0B" },
    { name: "走神", value: behaviors.filter(b => b.behavior_type === "idle").length || 12, color: "#EF4444" }
  ];

  const radarData = [
    { subject: "专注度", A: aiReport?.attentionScore || 78, full: 100 },
    { subject: "互动参与", A: aiReport?.interactionScore || 65, full: 100 },
    { subject: "答题正确率", A: 72, full: 100 },
    { subject: "出勤率", A: 95, full: 100 },
    { subject: "作业完成", A: 88, full: 100 },
    { subject: "团队协作", A: 70, full: 100 }
  ];

  const hourlyData = Array.from({ length: 24 }, (_, i) => ({
    hour: `${i}:00`,
    活跃度: Math.floor(Math.abs(Math.sin(i * 0.4) * 80 + Math.random() * 20))
  }));

  const heatmapData = Array.from({ length: 7 }, (_, day) =>
    Array.from({ length: 12 }, (_, hour) => ({
      day, hour: hour + 8,
      value: Math.floor(Math.random() * 100)
    }))
  ).flat();

  const tabs = [
    { id: "overview", label: "数据总览", icon: BarChart3 },
    { id: "behavior", label: "行为分析", icon: Activity },
    { id: "ai", label: "AI 报告", icon: Brain }
  ];

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gradient">学习数据中心</h1>
            <p className="text-slate-400 mt-1">全面分析学习行为，AI 赋能精准教学</p>
          </div>
          <div className="flex items-center gap-2 bg-white/5 rounded-xl p-1">
            {tabs.map(t => {
              const Icon = t.icon;
              return (
                <button key={t.id} onClick={() => setActiveTab(t.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                    activeTab === t.id ? "bg-gradient-to-r from-cyber/20 to-nebula/20 text-cyber" : "text-slate-400 hover:text-white"
                  }`}>
                  <Icon size={18} />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-96">
            <div className="animate-spin w-12 h-12 border-3 border-cyber border-t-transparent rounded-full" />
          </div>
        ) : (
          <>
            {activeTab === "overview" && overview && (
              <div className="space-y-6">
                <div className="grid grid-cols-4 gap-5">
                  {user?.role === "student" ? [
                    { label: "已报名课程", value: overview.enrolled || 0, icon: "📚", color: "cyan" },
                    { label: "学习总时长", value: `${overview.totalMinutes || 0} 分钟`, icon: "⏱️", color: "nebula" },
                    { label: "已完成课程", value: overview.completed || 0, icon: "🎯", color: "aurora" },
                    { label: "连续学习", value: `${overview.streak || 0} 天`, icon: "🔥", color: "orange" }
                  ].map((s, i) => (
                    <motion.div key={i}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 * i }}
                      className="glass-panel p-6">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-3xl">{s.icon}</span>
                        <span className="text-xs text-slate-400">{s.label}</span>
                      </div>
                      <div className={`text-4xl font-bold text-${s.color}`}>{s.value}</div>
                    </motion.div>
                  )) : [
                    { label: "我的课程", value: overview.myCourses || 0, icon: "📚", color: "cyan" },
                    { label: "学生总数", value: overview.totalStudents || 0, icon: "👥", color: "nebula" },
                    { label: "进行中课堂", value: overview.liveSessions || 0, icon: "🎬", color: "aurora" },
                    { label: "平均进度", value: `${overview.avgProgress || 0}%`, icon: "📈", color: "orange" }
                  ].map((s, i) => (
                    <motion.div key={i}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 * i }}
                      className="glass-panel p-6">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-3xl">{s.icon}</span>
                        <span className="text-xs text-slate-400">{s.label}</span>
                      </div>
                      <div className="text-4xl font-bold text-gradient">{s.value}</div>
                    </motion.div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="glass-panel p-6"
                  >
                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                      <TrendingUp className="text-cyber" size={20} />
                      本周学习趋势
                    </h3>
                    <ResponsiveContainer width="100%" height={280}>
                      <AreaChart data={weeklyData}>
                        <defs>
                          <linearGradient id="colorTime" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#00F0FF" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#00F0FF" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                        <YAxis stroke="#64748b" fontSize={11} />
                        <Tooltip contentStyle={{ background: "#1E293B", border: "1px solid #00F0FF33", borderRadius: "8px" }} />
                        <Area type="monotone" dataKey="学习时长" stroke="#00F0FF" fill="url(#colorTime)" strokeWidth={2} />
                        <Line type="monotone" dataKey="专注度" stroke="#8B5CF6" strokeWidth={2} dot={{ fill: "#8B5CF6" }} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="glass-panel p-6"
                  >
                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                      <Zap className="text-yellow-400" size={20} />
                      24小时活跃度分布
                    </h3>
                    <ResponsiveContainer width="100%" height={280}>
                      <BarChart data={hourlyData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis dataKey="hour" stroke="#64748b" fontSize={10} />
                        <YAxis stroke="#64748b" fontSize={11} />
                        <Tooltip contentStyle={{ background: "#1E293B", border: "none", borderRadius: "8px" }} />
                        <Bar dataKey="活跃度" fill="url(#barGradient)" radius={[4, 4, 0, 0]} />
                        <defs>
                          <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#00F0FF" />
                            <stop offset="100%" stopColor="#8B5CF6" />
                          </linearGradient>
                        </defs>
                      </BarChart>
                    </ResponsiveContainer>
                  </motion.div>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="glass-panel p-6"
                >
                  <h3 className="font-semibold mb-4 flex items-center gap-2">
                    <Eye className="text-nebula" size={20} />
                    学习热力图（本周 8:00-20:00）
                  </h3>
                  <div className="grid grid-cols-12 gap-2">
                    {heatmapData.map((d, i) => {
                      const intensity = d.value / 100;
                      return (
                        <div key={i} className="aspect-square rounded-md transition-all hover:scale-110"
                          style={{
                            backgroundColor: `rgba(0, 240, 255, ${0.1 + intensity * 0.9})`,
                            boxShadow: intensity > 0.7 ? `0 0 10px rgba(0, 240, 255, ${intensity * 0.5})` : "none"
                          }}
                          title={`周${["一", "二", "三", "四", "五", "六", "日"][d.day]} ${d.hour}:00 - 活跃度: ${d.value}%`}
                        />
                      );
                    })}
                  </div>
                  <div className="flex justify-end items-center gap-3 mt-4 text-xs text-slate-500">
                    <span>低</span>
                    <div className="flex gap-1">
                      {[0.2, 0.4, 0.6, 0.8, 1].map((v, i) => (
                        <div key={i} className="w-4 h-4 rounded"
                          style={{ backgroundColor: `rgba(0, 240, 255, ${v})` }} />
                      ))}
                    </div>
                    <span>高</span>
                  </div>
                </motion.div>
              </div>
            )}

            {activeTab === "behavior" && (
              <div className="space-y-6">
                <div className="grid grid-cols-5 gap-4">
                  {[
                    { label: "课堂发言", icon: Mic, value: 156, color: "cyan" },
                    { label: "聊天消息", icon: MessageSquare, value: 328, color: "nebula" },
                    { label: "举手次数", icon: Zap, value: 42, color: "yellow" },
                    { label: "专注时长", icon: Eye, value: "12.5h", color: "aurora" },
                    { label: "参与学生", icon: Users, value: 89, color: "orange" }
                  ].map((s, i) => {
                    const Icon = s.icon;
                    return (
                      <motion.div key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 * i }}
                        className="glass-panel p-5 text-center">
                        <Icon size={28} className={`text-${s.color} mx-auto mb-3`} />
                        <div className="text-3xl font-bold text-gradient mb-1">{s.value}</div>
                        <div className="text-xs text-slate-400">{s.label}</div>
                      </motion.div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-panel p-6"
                  >
                    <h3 className="font-semibold mb-4">行为类型分布</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie data={behaviorTypeData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" stroke="none" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                          {behaviorTypeData.map((entry, index) => (
                            <Cell key={index} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ background: "#1E293B", border: "none", borderRadius: "8px" }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-panel p-6"
                  >
                    <h3 className="font-semibold mb-4">能力雷达图</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <RadarChart data={radarData}>
                        <PolarGrid stroke="#334155" />
                        <PolarAngleAxis dataKey="subject" stroke="#64748b" fontSize={11} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#334155" fontSize={10} />
                        <Radar name="你" dataKey="A" stroke="#00F0FF" fill="#00F0FF" fillOpacity={0.3} strokeWidth={2} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </motion.div>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass-panel p-6"
                >
                  <h3 className="font-semibold mb-4">近期行为记录</h3>
                  <div className="space-y-2 max-h-80 overflow-y-auto scrollbar-thin">
                    {behaviors.slice(0, 30).map((b, i) => {
                      const typeMap: Record<string, { icon: string; color: string; label: string }> = {
                        join: { icon: "👋", color: "text-cyber", label: "加入课堂" },
                        speak: { icon: "🎤", color: "text-aurora", label: "发言" },
                        chat: { icon: "💬", color: "text-nebula", label: "发送消息" },
                        raise_hand: { icon: "✋", color: "text-yellow-400", label: "举手" },
                        focus: { icon: "👀", color: "text-cyber", label: "专注学习" },
                        idle: { icon: "💤", color: "text-slate-500", label: "走神" }
                      };
                      const t = typeMap[b.behavior_type] || { icon: "📌", color: "text-slate-400", label: b.behavior_type };
                      return (
                        <div key={i} className="flex items-center gap-4 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all">
                          <span className="text-2xl">{t.icon}</span>
                          <div className="flex-1">
                            <span className={`font-medium ${t.color}`}>{t.label}</span>
                            <span className="text-slate-500 text-sm ml-3">
                              {new Date(b.recorded_at).toLocaleString("zh-CN")}
                            </span>
                          </div>
                          <span className="text-xs text-slate-500">时长 {Math.round(b.duration)}秒</span>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              </div>
            )}

            {activeTab === "ai" && aiReport && (
              <div className="space-y-6">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="glass-strong p-8 glow-border"
                >
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyber to-nebula flex items-center justify-center">
                      <Brain size={32} className="text-deepspace" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-gradient">AI 课堂分析报告</h2>
                      <p className="text-slate-400 text-sm">生成时间：{new Date(aiReport.generatedAt).toLocaleString("zh-CN")}</p>
                    </div>
                    <div className="ml-auto text-right">
                      <div className="text-5xl font-bold text-gradient mb-1">{aiReport.attentionScore}</div>
                      <div className="text-sm text-slate-400">综合专注指数</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-6 mb-8">
                    <div className="glass-panel p-5 text-center">
                      <div className="text-4xl font-bold text-cyber mb-1">{aiReport.attentionScore}%</div>
                      <div className="text-sm text-slate-400">注意力评分</div>
                      <div className="w-full h-2 bg-white/10 rounded-full mt-3 overflow-hidden">
                        <div className="h-full bg-cyber" style={{ width: `${aiReport.attentionScore}%` }} />
                      </div>
                    </div>
                    <div className="glass-panel p-5 text-center">
                      <div className="text-4xl font-bold text-nebula mb-1">{aiReport.interactionScore}%</div>
                      <div className="text-sm text-slate-400">互动参与评分</div>
                      <div className="w-full h-2 bg-white/10 rounded-full mt-3 overflow-hidden">
                        <div className="h-full bg-nebula" style={{ width: `${aiReport.interactionScore}%` }} />
                      </div>
                    </div>
                    <div className="glass-panel p-5 text-center">
                      <div className={`text-4xl font-bold mb-1 ${
                        aiReport.overallRating === "优秀" ? "text-aurora" :
                        aiReport.overallRating === "良好" ? "text-cyber" : "text-yellow-400"
                      }`}>
                        {aiReport.overallRating}
                      </div>
                      <div className="text-sm text-slate-400">综合评级</div>
                      <div className="mt-3">
                        <Award size={28} className={`mx-auto ${
                          aiReport.overallRating === "优秀" ? "text-aurora" :
                          aiReport.overallRating === "良好" ? "text-cyber" : "text-yellow-400"
                        }`} />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="glass-panel p-5">
                      <h3 className="font-semibold mb-4 flex items-center gap-2">
                        <Target className="text-cyber" size={18} />
                        行为分布统计
                      </h3>
                      <div className="space-y-3">
                        {Object.entries(aiReport.behaviorBreakdown || { join: 12, speak: 8, chat: 15, focus: 45, idle: 5 }).map(([k, v]) => {
                          const labels: Record<string, string> = { join: "进入课堂", speak: "发言", chat: "聊天", focus: "专注", idle: "走神", raise_hand: "举手" };
                          const max = Math.max(...Object.values(aiReport.behaviorBreakdown || { join: 12, speak: 8, chat: 15, focus: 45, idle: 5 }) as number[]);
                          return (
                            <div key={k}>
                              <div className="flex justify-between text-sm mb-1">
                                <span>{labels[k] || k}</span>
                                <span className="text-cyber">{v} 次</span>
                              </div>
                              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                <div className="h-full bg-gradient-to-r from-cyber to-nebula" style={{ width: `${(v as number) / max * 100}%` }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <div className="glass-panel p-5">
                      <h3 className="font-semibold mb-4 flex items-center gap-2">
                        <Brain className="text-nebula" size={18} />
                        AI 学习建议
                      </h3>
                      <div className="space-y-3">
                        {(aiReport.suggestions?.length ? aiReport.suggestions : [
                          "课堂注意力表现优秀，继续保持良好的学习状态",
                          "建议增加课堂互动次数，积极参与讨论",
                          "可以尝试更主动地举手发言，提升表达能力",
                          "课后及时复习，巩固课堂所学知识"
                        ]).map((s: string, i: number) => (
                          <div key={i} className="flex gap-3 p-3 rounded-lg bg-gradient-to-r from-cyber/5 to-transparent border-l-2 border-cyber">
                            <span className="text-cyber font-bold">💡</span>
                            <p className="text-sm text-slate-300">{s}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
}
