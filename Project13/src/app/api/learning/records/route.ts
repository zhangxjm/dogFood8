import { NextRequest, NextResponse } from "next/server";
import { getLearningRecords } from "@/lib/db/courses";
import { getUserByToken } from "@/lib/db/auth";

export async function GET(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "") || req.cookies.get("token")?.value || "";
  const user = token ? await getUserByToken(token) : null;
  if (!user) return NextResponse.json({ records: [] });
  const records = await getLearningRecords(user.id);
  return NextResponse.json({ records });
}
