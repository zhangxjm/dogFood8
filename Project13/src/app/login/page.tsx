"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Mail, Lock, User, GraduationCap } from "lucide-react";
import { useAuthStore, apiFetch } from "@/store/auth";
import { motion } from "framer-motion";

export default function LoginPage() {
  const [email, setEmail] = useState("student@edu.com");
  const [password, setPassword] = useState("student123");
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
      const res = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
      if (res.error) throw new Error(res.error);
      setToken(res.token);
      setUser(res.user);
      localStorage.setItem("token", res.token);
      localStorage.setItem("user", JSON.stringify(res.user));
      router.push("/");
    } catch (e: any) {
      setErr(e.message);
    } finally { setLoading(false); }
  };

  const quickLogin = async (role: string) => {
    const accounts = {
      teacher: { email: "teacher@edu.com", password: "teacher123" },
      student: { email: "student@edu.com", password: "student123" },
      admin: { email: "admin@edu.com", password: "admin123" }
    } as any;
    setEmail(accounts[role].email);
    setPassword(accounts[role].password);
    submit({ preventDefault: () => {} } as any);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-deepspace star-bg relative overflow-hidden p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-strong p-10 w-full max-w-md relative z-10 glow-border"
      >
        <div className="flex justify-center mb-8">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyber to-nebula flex items-center justify-center animate-glow-pulse">
            <GraduationCap size={42} className="text-deepspace" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-center mb-2 text-gradient">元宇宙课堂</h1>
        <p className="text-center text-slate-400 mb-8">沉浸式虚拟教育平台</p>

        <form onSubmit={submit} className="space-y-5">
          <div>
            <label className="text-sm text-slate-400 block mb-2">邮箱</label>
            <div className="relative">
              <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                className="input-field pl-12" placeholder="请输入邮箱" required />
            </div>
          </div>
          <div>
            <label className="text-sm text-slate-400 block mb-2">密码</label>
            <div className="relative">
              <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input type={showPwd ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)}
                className="input-field pl-12 pr-12" placeholder="请输入密码" required />
              <button type="button" onClick={() => setShowPwd(!showPwd)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-cyber">
                {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          {err && <div className="text-red-400 text-sm text-center bg-red-500/10 rounded-lg py-2 border border-red-500/20">{err}</div>}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? "登录中..." : "进入虚拟课堂"}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-white/5">
          <p className="text-xs text-slate-500 text-center mb-3">快速登录体验</p>
          <div className="grid grid-cols-3 gap-2">
            <button onClick={() => quickLogin("teacher")} className="btn-secondary !py-2 !px-2 text-xs">👨‍🏫 教师</button>
            <button onClick={() => quickLogin("student")} className="btn-secondary !py-2 !px-2 text-xs">👨‍🎓 学生</button>
            <button onClick={() => quickLogin("admin")} className="btn-secondary !py-2 !px-2 text-xs">👨‍💼 管理</button>
          </div>
        </div>

        <p className="text-center text-sm text-slate-400 mt-6">
          还没有账号？ <Link href="/register" className="text-cyber hover:underline">立即注册</Link>
        </p>
      </motion.div>
    </div>
  );
}
