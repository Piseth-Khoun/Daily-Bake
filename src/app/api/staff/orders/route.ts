import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getDb } from "@/lib/db";
import { londonDayBounds } from "@/lib/hours";
import { isStaff } from "@/lib/staffAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  if (!isStaff(request)) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const bounds = londonDayBounds();
  const rows = getDb().prepare("SELECT id, number, name, phone, pickup_at AS pickupAt, status FROM orders WHERE pickup_at >= ? AND pickup_at < ? AND status != 'collected' ORDER BY pickup_at").all(bounds.start, bounds.end) as { id: string; number: number; name: string; phone: string; pickupAt: string; status: string }[];
  return NextResponse.json(rows.map((order) => ({ ...order, pickupLabel: new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(order.pickupAt)) })), { headers: { "Cache-Control": "no-store" } });
}
