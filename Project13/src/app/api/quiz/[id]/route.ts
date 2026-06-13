import { NextRequest, NextResponse } from "next/server";
import { getQuizDetail, submitAnswers, getQuizStats } from "@/lib/db/quiz";
import { getUserByToken } from "@/lib/db/auth";

async function getAuth(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "") || req.cookies.get("token")?.value || "";
  return token ? await getUserByToken(token) : null;
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const quiz = await getQuizDetail(parseInt(params.id));
  if (!quiz) return NextResponse.json({ error: "测试不存在" }, { status: 404 });
  return NextResponse.json({ quiz });
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getAuth(req);
  if (!user) return NextResponse.json({ error: "请先登录" }, { status: 401 });
  const body = await req.json();
  if (body.action === "stats") {
    const stats = await getQuizStats(parseInt(params.id));
    return NextResponse.json({ stats });
  }
  const result = await submitAnswers(parseInt(params.id), user.id, body.answers, body.timeSpent || 0);
  return NextResponse.json({ result });
}
