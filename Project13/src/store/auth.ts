"use client";

import { create } from "zustand";

export interface User {
  id: number;
  email: string;
  name: string;
  role: string;
  avatar: string;
  created_at: string;
}

interface AppState {
  user: User | null;
  token: string | null;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  logout: () => void;
  initAuth: () => void;
  updateUser: (patch: Partial<User>) => void;
}

export const useAuthStore = create<AppState>((set, get) => ({
  user: null,
  token: null,
  setUser: (user) => {
    if (typeof localStorage !== "undefined" && user) {
      localStorage.setItem("user", JSON.stringify(user));
    }
    set({ user });
  },
  setToken: (token) => {
    if (typeof localStorage !== "undefined") {
      if (token) localStorage.setItem("token", token);
      else localStorage.removeItem("token");
    }
    set({ token });
  },
  logout: () => {
    if (typeof document !== "undefined") {
      document.cookie = "token=;path=/;max-age=0";
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
    set({ user: null, token: null });
  },
  initAuth: () => {
    if (typeof window === "undefined") return;
    const token = localStorage.getItem("token");
    const userStr = localStorage.getItem("user");
    if (token && userStr) {
      try {
        set({ token, user: JSON.parse(userStr) });
      } catch {}
    }
  },
  updateUser: (patch) => {
    const current = get().user;
    if (!current) return;
    const updated = { ...current, ...patch };
    if (typeof localStorage !== "undefined") {
      localStorage.setItem("user", JSON.stringify(updated));
    }
    set({ user: updated });
  }
}));

export async function apiFetch(path: string, options: RequestInit = {}) {
  const token = typeof localStorage !== "undefined" ? localStorage.getItem("token") : "";
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> || {})
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(path, { ...options, headers });
  return res.json();
}
