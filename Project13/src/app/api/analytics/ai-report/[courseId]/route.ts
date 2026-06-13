import { NextRequest, NextResponse } from "next/server";
import { generateAIReport } from "@/lib/db/analytics";
import { getUserByToken } from "@/lib/db/auth";

export async function GET(req: NextRequest, { params }: { params: { courseId: string } }) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "") || req.cookies.get("token")?.value || "";
  const user = token ? await getUserByToken(token) : null;
  if (!user) return NextResponse.json({ error: "请先登录" }, { status: 401 });
  const report = await generateAIReport(parseInt(params.courseId), user.id);
  return NextResponse.json({ report });
}
