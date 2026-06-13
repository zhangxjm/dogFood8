import { NextRequest, NextResponse } from "next/server";
import { getOverview } from "@/lib/db/analytics";
import { getUserByToken } from "@/lib/db/auth";

async function getAuth(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "") || req.cookies.get("token")?.value || "";
  return token ? await getUserByToken(token) : null;
}

export async function GET(req: NextRequest) {
  const user = await getAuth(req);
  if (!user) return NextResponse.json({ error: "请先登录" }, { status: 401 });
  const overview = await getOverview(user.id, user.role);
  return NextResponse.json({ overview });
}
