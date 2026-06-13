import { NextRequest, NextResponse } from "next/server";
import { getUserByToken } from "@/lib/db/auth";

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.replace("Bearer ", "") || req.cookies.get("token")?.value || "";
  if (!token) return NextResponse.json({ user: null });
  const user = await getUserByToken(token);
  return NextResponse.json({ user });
}
