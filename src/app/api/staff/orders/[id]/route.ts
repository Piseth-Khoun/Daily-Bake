import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { isStaff } from "@/lib/staffAuth";

export const runtime = "nodejs";
const schema = z.object({ status: z.enum(["making", "ready", "collected"]) });

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!isStaff(request)) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Choose an order status." }, { status: 400 });
  const { id } = await context.params;
  const result = getDb().prepare("UPDATE orders SET status = ? WHERE id = ?").run(parsed.data.status, id);
  if (!result.changes) return NextResponse.json({ error: "We cannot find that order." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
