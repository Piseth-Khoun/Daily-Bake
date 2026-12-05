import { NextResponse } from "next/server";
import { z } from "zod";
import { cookieName, staffCookieValue } from "@/lib/staffAuth";

export const runtime = "nodejs";
const schema = z.object({ pin: z.string().min(1).max(64) });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !process.env.STAFF_PIN || parsed.data.pin !== process.env.STAFF_PIN) {
    return NextResponse.json({ error: "That PIN did not match." }, { status: 401 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(cookieName, staffCookieValue(), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 12 * 60 * 60 });
  return response;
}
