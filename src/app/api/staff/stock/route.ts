import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { isStaff } from "@/lib/staffAuth";
import { londonDate } from "@/lib/hours";
import { counterItems } from "@/lib/menu";

export const runtime = "nodejs";
const schema = z.object({ itemId: z.string().min(1), left: z.number().int().min(0).max(999) });

export async function PATCH(request: NextRequest) {
  if (!isStaff(request)) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Choose a stock amount." }, { status: 400 });
  if (!counterItems.some((item) => item.id === parsed.data.itemId && item.stock !== null)) return NextResponse.json({ error: "Choose an item on the counter." }, { status: 400 });
  const result = getDb().prepare("INSERT INTO stock(item_id, day, left) VALUES (?, ?, ?) ON CONFLICT(item_id, day) DO UPDATE SET left = excluded.left")
    .run(parsed.data.itemId, londonDate(), parsed.data.left);
  return NextResponse.json({ ok: !!result.changes });
}
