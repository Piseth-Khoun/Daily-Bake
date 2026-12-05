import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { nanoid } from "nanoid";
import { z } from "zod";
import { getDb, getSlots, readCounter } from "@/lib/db";
import { menu } from "@/lib/menu";
import { londonDate } from "@/lib/hours";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const orderSchema = z.object({
  name: z.string().trim().min(1, "Please add your name.").max(100),
  phone: z.string().trim().min(7).max(25).regex(/^(?:(?:\+44\s?7\d{3})|(?:\(?07\d{3}\)?))[\s\d]{6,12}$/, "Please check your mobile number."),
  email: z.string().trim().email().optional().or(z.literal("")),
  note: z.string().max(200).optional().default(""),
  pickupAt: z.string().datetime(),
  nutsConfirmed: z.literal(true),
  website: z.string().optional().default(""),
  lines: z.array(z.object({
    itemId: z.string().min(1),
    qty: z.number().int().min(1).max(10),
    options: z.record(z.string(), z.string()).default({}),
  })).min(1),
});

const rateLimit = new Map<string, number[]>();

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Please check your details and try again." }, { status: 400 });
  if (parsed.data.website) return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 400 });
  const requestHeaders = await headers();
  const forwarded = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || requestHeaders.get("x-real-ip") || "unknown";
  const recent = (rateLimit.get(ip) || []).filter((time) => Date.now() - time < 10 * 60 * 1000);
  if (recent.length >= 5) return NextResponse.json({ error: "Please wait a little before placing another order." }, { status: 429 });
  const data = parsed.data;
  readCounter();
  const items = new Map(menu.map((item) => [item.id, item]));
  const totalItems = data.lines.reduce((sum, line) => sum + line.qty, 0);
  if (totalItems > 20) return NextResponse.json({ error: "Your order has too many items." }, { status: 400 });
  for (const line of data.lines) {
    const item = items.get(line.itemId);
    if (item?.options?.length && !item.options.includes(line.options.milk || "")) return NextResponse.json({ error: "Choose a milk for your drink." }, { status: 400 });
    if (!item?.options?.length && Object.keys(line.options).length) return NextResponse.json({ error: "Check the options for your item." }, { status: 400 });
  }
  const slots = getSlots();
  const slot = slots.slots.find((entry) => entry.value === data.pickupAt);
  if (!slots.open || !slot) return NextResponse.json({ error: "Pick a time to collect." }, { status: 409 });
  if (slot.full) return NextResponse.json({ error: "That time has just filled up. Please pick another.", code: "slot_full" }, { status: 409 });
  for (const line of data.lines) if (!items.has(line.itemId)) return NextResponse.json({ error: "Something in your order is no longer available." }, { status: 409 });

  const db = getDb();
  const id = nanoid(21);
  let conflict: string | null = null;
  try {
    const createOrder = db.transaction(() => {
      const currentSlot = db.prepare("SELECT COUNT(*) AS count FROM orders WHERE pickup_at = ? AND status != 'collected'").get(data.pickupAt) as { count: number };
      if (currentSlot.count >= 5) { conflict = "slot"; throw new Error("slot"); }
      const requiredStock = new Map<string, number>();
      for (const line of data.lines) {
        const item = items.get(line.itemId)!;
        if (item.counted) requiredStock.set(item.id, (requiredStock.get(item.id) || 0) + line.qty);
      }
      for (const [itemId, quantity] of requiredStock) {
        const item = items.get(itemId)!;
        const stock = db.prepare("SELECT left FROM stock WHERE item_id = ? AND day = ?").get(item.id, londonDate()) as { left: number } | undefined;
        if (!stock || stock.left < quantity) { conflict = item.id; throw new Error("stock"); }
      }
      const orderNumber = (db.prepare("SELECT COALESCE(MAX(number), 1000) + 1 AS number FROM orders").get() as { number: number }).number;
      db.prepare("INSERT INTO orders(id, number, name, phone, email, note, pickup_at, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'received', ?)")
        .run(id, orderNumber, data.name, data.phone, data.email || null, data.note || null, data.pickupAt, new Date().toISOString());
      const saveLine = db.prepare("INSERT INTO order_items(order_id, item_id, qty, options, price_pence) VALUES (?, ?, ?, ?, ?)");
      const reduce = db.prepare("UPDATE stock SET left = left - ? WHERE item_id = ? AND day = ?");
      const today = londonDate();
      for (const line of data.lines) {
        const item = items.get(line.itemId)!;
        saveLine.run(id, item.id, line.qty, JSON.stringify(line.options), item.price);
        if (item.counted) reduce.run(line.qty, item.id, today);
      }
    });
    createOrder();
  } catch {
    if (conflict === "slot") return NextResponse.json({ error: "That time has just filled up. Please pick another.", code: "slot_full" }, { status: 409 });
    if (conflict) {
      const itemName = items.get(conflict)?.name ?? conflict;
      return NextResponse.json({ error: `Sorry, the ${itemName} just ran out. We have taken it out of your order.`, code: "stock", itemId: conflict }, { status: 409 });
    }
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
  rateLimit.set(ip, [...recent, Date.now()]);
  readCounter();
  return NextResponse.json({ id }, { status: 201 });
}
