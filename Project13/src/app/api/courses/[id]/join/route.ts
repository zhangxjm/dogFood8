import { NextRequest, NextResponse } from "next/server";
import { enrollCourse, updateProgress } from "@/lib/db/courses";
import { getUserByToken } from "@/lib/db/auth";

async function getAuth(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "") || req.cookies.get("token")?.value || "";
  return token ? await getUserByToken(token) : null;
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getAuth(req);
  if (!user) return NextResponse.json({ error: "请先登录" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  if (body.action === "progress") {
    await updateProgress(user.id, parseInt(params.id), body.progress, body.position, body.timeSpent);
    return NextResponse.json({ success: true });
  }
  await enrollCourse(user.id, parseInt(params.id));
  return NextResponse.json({ success: true });
}
