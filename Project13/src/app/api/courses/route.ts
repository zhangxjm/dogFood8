import { NextRequest, NextResponse } from "next/server";
import { getCourses, createCourse } from "@/lib/db/courses";
import { getUserByToken } from "@/lib/db/auth";

async function getAuth(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "") || req.cookies.get("token")?.value || "";
  return token ? await getUserByToken(token) : null;
}

export async function GET(req: NextRequest) {
  const user = await getAuth(req);
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") || undefined;
  const courses = await getCourses({ status, userId: user?.id });
  return NextResponse.json({ courses });
}

export async function POST(req: NextRequest) {
  const user = await getAuth(req);
  if (!user || user.role !== "teacher") return NextResponse.json({ error: "无权限" }, { status: 403 });
  const body = await req.json();
  const course = await createCourse({
    title: body.title,
    description: body.description,
    teacherId: user.id,
    scheduledAt: body.scheduledAt,
    coverImage: body.coverImage
  });
  return NextResponse.json({ course });
}
