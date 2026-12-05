import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { menu, money } from "@/lib/menu";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const db = getDb();
  const order = db.prepare("SELECT id, number, name, pickup_at AS pickupAt, status FROM orders WHERE id = ?").get(id) as { id: string; number: number; name: string; pickupAt: string; status: string } | undefined;
  if (!order) return NextResponse.json({ error: "We cannot find that order." }, { status: 404 });
  const lines = db.prepare("SELECT item_id AS itemId, qty, options, price_pence AS price FROM order_items WHERE order_id = ?").all(id) as { itemId: string; qty: number; options: string; price: number }[];
  const menuById = new Map(menu.map((item) => [item.id, item]));
  const items = lines.map((line) => ({ name: menuById.get(line.itemId)?.name ?? line.itemId, qty: line.qty, options: JSON.parse(line.options) as Record<string, string>, lineTotal: line.qty * line.price }));
  const total = lines.reduce((sum, line) => sum + line.qty * line.price, 0);
  return NextResponse.json({ ...order, pickupLabel: new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(order.pickupAt)), items, total, totalLabel: money(total, true) }, { headers: { "Cache-Control": "no-store" } });
}
