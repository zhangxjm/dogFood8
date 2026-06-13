import { NextResponse } from "next/server";
import { getUserByToken, updateUser } from "@/lib/db/auth";

export async function GET(req: Request) {
  try {
    const token = req.headers.get("authorization")?.replace("Bearer ", "") || "";
    const user = await getUserByToken(token);
    if (!user) return NextResponse.json({ error: "未登录" }, { status: 401 });
    return NextResponse.json({ user });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

export async function PUT(req: Request) {
  try {
    const token = req.headers.get("authorization")?.replace("Bearer ", "") || "";
    const user = await getUserByToken(token);
    if (!user) return NextResponse.json({ error: "未登录" }, { status: 401 });
    const body = await req.json();
    const updates: any = {};
    if (body.name !== undefined) updates.name = body.name;
    if (body.avatar !== undefined) updates.avatar = body.avatar;
    const updated = await updateUser(user.id, updates);
    return NextResponse.json({ user: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
