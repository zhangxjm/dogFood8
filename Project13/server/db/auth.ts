import { getDB, runSQL, saveDB } from "./index";
import * as jwt from "jsonwebtoken";
import * as bcrypt from "bcryptjs";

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
  const db = await getDB();
  const existing = runSQL(db, "SELECT id FROM users WHERE email = ?", [email]);
  if (existing.length > 0) throw new Error("该邮箱已注册");
  const hash = bcrypt.hashSync(password, 10);
  runSQL(db,
    "INSERT INTO users (email, password_hash, name, role, avatar) VALUES (?, ?, ?, ?, ?)",
    [email, hash, name, role, role === "teacher" ? "👨‍🏫" : role === "admin" ? "👨‍💼" : "👨‍🎓"]
  );
  const rows = runSQL(db, "SELECT * FROM users WHERE email = ?", [email]);
  saveDB();
  const user = rows[0];
  const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: "7d" });
  return { user: sanitizeUser(user), token };
}

export async function loginUser(email: string, password: string): Promise<{ user: User; token: string }> {
  const db = await getDB();
  const rows = runSQL(db, "SELECT * FROM users WHERE email = ?", [email]);
  if (rows.length === 0) throw new Error("用户不存在");
  const user = rows[0];
  if (!bcrypt.compareSync(password, user.password_hash)) throw new Error("密码错误");
  const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: "7d" });
  return { user: sanitizeUser(user), token };
}

export async function getUserByToken(token: string): Promise<User | null> {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const db = await getDB();
    const rows = runSQL(db, "SELECT * FROM users WHERE id = ?", [decoded.userId]);
    if (rows.length === 0) return null;
    return sanitizeUser(rows[0]);
  } catch {
    return null;
  }
}

export async function getUserById(id: number): Promise<User | null> {
  const db = await getDB();
  const rows = runSQL(db, "SELECT * FROM users WHERE id = ?", [id]);
  return rows.length > 0 ? sanitizeUser(rows[0]) : null;
}

function sanitizeUser(row: any): User {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    avatar: row.avatar,
    created_at: row.created_at
  };
}
