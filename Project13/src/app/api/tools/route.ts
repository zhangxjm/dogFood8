import { NextRequest, NextResponse } from "next/server";
import { getTools, createSession } from "@/lib/db/analytics";

export async function GET() {
  const tools = await getTools();
  return NextResponse.json({ tools });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (body.action === "createSession") {
    const session = await createSession(body.courseId);
    return NextResponse.json(session);
  }
  return NextResponse.json({ ok: true });
}
