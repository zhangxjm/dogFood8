import { NextRequest, NextResponse } from "next/server";
import { createQuiz } from "@/lib/db/quiz";
import { getUserByToken } from "@/lib/db/auth";

async function getAuth(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "") || req.cookies.get("token")?.value || "";
  return token ? await getUserByToken(token) : null;
}

export async function POST(req: NextRequest) {
  const user = await getAuth(req);
  if (!user || user.role !== "teacher") return NextResponse.json({ error: "无权限" }, { status: 403 });
  const body = await req.json();
  const quiz = await createQuiz(body);
  return NextResponse.json({ quiz });
}
