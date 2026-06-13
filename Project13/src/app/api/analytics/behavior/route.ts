import { NextRequest, NextResponse } from "next/server";
import { getBehaviorData } from "@/lib/db/analytics";
import { getUserByToken } from "@/lib/db/auth";

export async function GET(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "") || req.cookies.get("token")?.value || "";
  const user = token ? await getUserByToken(token) : null;
  if (!user) return NextResponse.json({ behaviors: [] });
  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get("sessionId");
  const behaviors = await getBehaviorData(sessionId ? parseInt(sessionId) : undefined, user.id);
  return NextResponse.json({ behaviors });
}
