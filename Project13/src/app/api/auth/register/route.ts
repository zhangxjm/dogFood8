import { NextRequest, NextResponse } from "next/server";
import { registerUser } from "@/lib/db/auth";
import * as cookie from "cookie";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { user, token } = await registerUser(body.email, body.password, body.name, body.role || "student");
    const res = NextResponse.json({ user, token });
    res.headers.set("Set-Cookie", cookie.serialize("token", token, {
      httpOnly: false, secure: false, path: "/", maxAge: 60 * 60 * 24 * 7
    }));
    return res;
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
