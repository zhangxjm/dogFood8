import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { initDatabase } from "@/lib/db/init";

export async function GET() {
  try {
    const db = await initDatabase();
    return NextResponse.json({ ok: true, users: db.users.length, courses: db.courses.length });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
