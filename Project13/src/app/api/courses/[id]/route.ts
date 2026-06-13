import { NextRequest, NextResponse } from "next/server";
import { getCourseById } from "@/lib/db/courses";
import { getUserByToken } from "@/lib/db/auth";

async function getAuth(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "") || req.cookies.get("token")?.value || "";
  return token ? await getUserByToken(token) : null;
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getAuth(req);
  const course = await getCourseById(parseInt(params.id), user?.id);
  if (!course) return NextResponse.json({ error: "课程不存在" }, { status: 404 });
  return NextResponse.json({ course });
}
