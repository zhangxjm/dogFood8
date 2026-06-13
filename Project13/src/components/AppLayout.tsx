"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Home, Users, BookOpen, BarChart3, Grid3X3, User, LogOut, GraduationCap, PenTool } from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { useEffect, useState } from "react";

const navItems = [
  { path: "/", label: "首页大厅", icon: Home },
  { path: "/courses", label: "课程管理", icon: BookOpen },
  { path: "/classroom", label: "虚拟教室", icon: Grid3X3 },
  { path: "/tools", label: "虚拟教具", icon: PenTool },
  { path: "/analytics", label: "数据分析", icon: BarChart3 },
  { path: "/profile", label: "个人中心", icon: User }
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, initAuth } = useAuthStore();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    initAuth();
    setReady(true);
  }, [initAuth]);

  useEffect(() => {
    if (!ready) return;
    const authUser = useAuthStore.getState().user;
    if (!authUser && !["/login", "/register"].includes(pathname || "")) {
      router.replace("/login");
    }
  }, [ready, pathname, router]);

  if (!ready || !user) {
    if (["/login", "/register"].includes(pathname || "")) {
      return <div className="min-h-screen bg-deepspace">{children}</div>;
    }
    return null;
  }

  return (
    <div className="min-h-screen bg-deepspace star-bg">
      <aside className="fixed left-0 top-0 h-screen w-60 glass-strong z-50 flex flex-col">
        <div className="p-6 border-b border-cyber/10">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyber to-nebula flex items-center justify-center text-xl">
              <GraduationCap size={24} className="text-deepspace" />
            </div>
            <div>
              <h1 className="font-bold text-gradient text-lg">元宇宙课堂</h1>
              <p className="text-xs text-slate-400">沉浸式虚拟教育</p>
            </div>
          </Link>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto scrollbar-thin">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.path || (item.path !== "/" && pathname?.startsWith(item.path));
            return (
              <Link key={item.path} href={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  active ? "bg-gradient-to-r from-cyber/20 to-nebula/20 text-cyber border border-cyber/30"
                         : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}>
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-cyber/10">
          <div className="glass-panel p-3 mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-nebula to-cyber flex items-center justify-center text-lg">
                {user.avatar || "👤"}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">{user.name}</div>
                <div className="text-xs text-slate-400">
                  {user.role === "teacher" ? "教师" : user.role === "admin" ? "管理员" : "学生"}
                </div>
              </div>
            </div>
          </div>
          <button onClick={() => { logout(); router.push("/login"); }}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all">
            <LogOut size={18} />
            <span>退出登录</span>
          </button>
        </div>
      </aside>
      <main className="ml-60 p-8 relative z-10">
        {children}
      </main>
    </div>
  );
}
