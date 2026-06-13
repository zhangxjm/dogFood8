"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Mail, Lock, User, GraduationCap } from "lucide-react";
import { useAuthStore, apiFetch } from "@/store/auth";
import { motion } from "framer-motion";

export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student" });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const router = useRouter();
  const setToken = useAuthStore(s => s.setToken);
  const setUser = useAuthStore(s => s.setUser);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(""); setLoading(true);
    try {
      const res = await apiFetch("/api/auth/register", {
        method: "POST", body: JSON.stringify(form)
      });
      if (res.error) throw new Error(res.error);
      setToken(res.token); setUser(res.user);
      localStorage.setItem("token", res.token);
      localStorage.setItem("user", JSON.stringify(res.user));
      router.push("/");
    } catch (e: any) { setErr(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-deepspace star-bg relative overflow-hidden p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-strong p-10 w-full max-w-md relative z-10 glow-border"
      >
        <div className="flex justify-center mb-8">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyber to-nebula flex items-center justify-center">
            <GraduationCap size={42} className="text-deepspace" />
          </div>
        </div>
        <h1 className="text-2xl font-bold text-center mb-8 text-gradient">创建元宇宙账号</h1>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-sm text-slate-400 block mb-2">姓名</label>
            <div className="relative">
              <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                className="input-field pl-12" placeholder="请输入姓名" required />
            </div>
          </div>
          <div>
            <label className="text-sm text-slate-400 block mb-2">邮箱</label>
            <div className="relative">
              <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                className="input-field pl-12" placeholder="请输入邮箱" required />
            </div>
          </div>
          <div>
            <label className="text-sm text-slate-400 block mb-2">密码</label>
            <div className="relative">
              <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input type={showPwd ? "text" : "password"} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                className="input-field pl-12 pr-12" placeholder="至少6位" required minLength={6} />
              <button type="button" onClick={() => setShowPwd(!showPwd)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-cyber">
                {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          <div>
            <label className="text-sm text-slate-400 block mb-2">身份选择</label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { v: "student", l: "👨‍🎓 我是学生" },
                { v: "teacher", l: "👨‍🏫 我是教师" }
              ].map(x => (
                <button key={x.v} type="button" onClick={() => setForm({ ...form, role: x.v })}
                  className={`py-3 rounded-lg transition-all ${
                    form.role === x.v
                      ? "bg-gradient-to-br from-cyber/30 to-nebula/30 border border-cyber/50 text-cyber"
                      : "bg-white/5 border border-white/10 text-slate-400"
                  }`}>
                  {x.l}
                </button>
              ))}
            </div>
          </div>
          {err && <div className="text-red-400 text-sm text-center bg-red-500/10 rounded-lg py-2">{err}</div>}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? "注册中..." : "创建账号"}
          </button>
        </form>
        <p className="text-center text-sm text-slate-400 mt-6">
          已有账号？ <Link href="/login" className="text-cyber hover:underline">立即登录</Link>
        </p>
      </motion.div>
    </div>
  );
}
