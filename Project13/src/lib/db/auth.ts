import { getDB, saveDB, nextId } from "./index";
import * as bcrypt from "bcryptjs";
import * as jwt from "jsonwebtoken";

export const JWT_SECRET = process.env.JWT_SECRET || "edu-metaverse-secret-key-2024";

export interface User {
  id: number;
  email: string;
  name: string;
  role: string;
  avatar: string;
  created_at: string;
}

export async function registerUser(email: string, password: string, name: string, role: string): Promise<{ user: User; token: string }> {
  const db = getDB();
  if (db.users.find((u: any) => u.email === email)) throw new Error("该邮箱已注册");
  const hash = bcrypt.hashSync(password, 10);
  const id = nextId("users");
  const user: any = {
    id, email, password_hash: hash, name, role,
    avatar: role === "teacher" ? "👨‍🏫" : role === "admin" ? "👨‍💼" : "👨‍🎓",
    created_at: new Date().toISOString()
  };
  db.users.push(user);
  saveDB();
  const token = jwt.sign({ userId: id, role }, JWT_SECRET, { expiresIn: "7d" });
  return { user: sanitizeUser(user), token };
}

export async function loginUser(email: string, password: string): Promise<{ user: User; token: string }> {
  const db = getDB();
  const user = db.users.find((u: any) => u.email === email);
  if (!user) throw new Error("用户不存在");
  if (!bcrypt.compareSync(password, user.password_hash)) throw new Error("密码错误");
  const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: "7d" });
  return { user: sanitizeUser(user), token };
}

export async function getUserByToken(token: string): Promise<User | null> {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const db = getDB();
    const user = db.users.find((u: any) => u.id === decoded.userId);
    return user ? sanitizeUser(user) : null;
  } catch { return null; }
}

export async function updateUser(userId: number, updates: Partial<{ name: string; avatar: string }>): Promise<User> {
  const db = getDB();
  const idx = db.users.findIndex((u: any) => u.id === userId);
  if (idx === -1) throw new Error("用户不存在");
  if (updates.name !== undefined) db.users[idx].name = updates.name;
  if (updates.avatar !== undefined) db.users[idx].avatar = updates.avatar;
  saveDB();
  return sanitizeUser(db.users[idx]);
}

function sanitizeUser(row: any): User {
  const { password_hash, ...rest } = row;
  return rest as User;
}
