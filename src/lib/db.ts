import Database from "better-sqlite3";
import path from "node:path";
import fs from "node:fs";
import { counterItems } from "@/lib/menu";
import { londonDate, londonParts, openingHours, timeZone, nextOpeningPhrase } from "@/lib/hours";
import { TZDate } from "@date-fns/tz";

declare global {
  var sprigDatabase: Database.Database | undefined;
  var sprigCleanupDay: string | undefined;
}

function database() {
  if (!global.sprigDatabase) {
    const file = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "little-sprig.sqlite");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const db = new Database(file);
    db.pragma("journal_mode = WAL");
    db.exec(`
      CREATE TABLE IF NOT EXISTS stock (item_id TEXT NOT NULL, day TEXT NOT NULL, left INTEGER NOT NULL, PRIMARY KEY (item_id, day));
      CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY, number INTEGER NOT NULL UNIQUE, name TEXT NOT NULL, phone TEXT NOT NULL,
        email TEXT, note TEXT, pickup_at TEXT NOT NULL, status TEXT NOT NULL, created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT, order_id TEXT NOT NULL, item_id TEXT NOT NULL,
        qty INTEGER NOT NULL, options TEXT NOT NULL, price_pence INTEGER NOT NULL,
        FOREIGN KEY(order_id) REFERENCES orders(id)
      );
      CREATE INDEX IF NOT EXISTS orders_pickup_idx ON orders(pickup_at);
      CREATE INDEX IF NOT EXISTS order_items_order_idx ON order_items(order_id);
    `);
    db.pragma("foreign_keys = ON");
    global.sprigDatabase = db;
  }
  const db = global.sprigDatabase;
  const today = londonDate();
  if (global.sprigCleanupDay !== today) {
    const cleanup = db.transaction(() => {
      db.prepare("DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE created_at < datetime('now', '-30 days'))").run();
      db.prepare("DELETE FROM orders WHERE created_at < datetime('now', '-30 days')").run();
    });
    cleanup();
    global.sprigCleanupDay = today;
  }
  return db;
}

export function readCounter() {
  const db = database();
  const now = new Date();
  const parts = londonParts(now);
  const today = londonDate(now);
  const bakingStarted = `${parts.hour}:${parts.minute}` >= "06:00";
  if (bakingStarted) {
    const seed = db.prepare("INSERT OR IGNORE INTO stock(item_id, day, left) VALUES (?, ?, ?)");
    const transaction = db.transaction(() => counterItems.forEach((item) => item.stock !== null && seed.run(item.id, today, item.stock)));
    transaction();
  }
  return counterItems.map((item) => {
    if (item.stock === null) return { id: item.id, name: item.name, price: item.price, left: null, status: "made" as const };
    const row = db.prepare("SELECT left FROM stock WHERE item_id = ? AND day = ?").get(item.id, today) as { left: number } | undefined;
    if (!row && !bakingStarted) return { id: item.id, name: item.name, price: item.price, left: null, status: "not_started" as const };
    const left = row?.left ?? item.stock;
    return { id: item.id, name: item.name, price: item.price, left, status: left === 0 ? "gone" as const : left <= 3 ? "low" as const : "available" as const };
  });
}

export function getSlots() {
  const now = new Date();
  const local = londonParts(now);
  const weekday = local.weekday;
  const hours = openingHours.find((entry) => entry.day === weekday);
  const isOpen = hours && `${local.hour}:${local.minute}` >= hours.open && `${local.hour}:${local.minute}` < hours.close;
  if (!hours) return { open: false, slots: [] as { value: string; label: string; full: boolean }[], message: `We are closed right now. Online orders open again at ${nextOpeningPhrase(now).replace("today at ", "").replace("tomorrow at ", "")}.` };
  const [year, month, day] = [Number(local.year), Number(local.month) - 1, Number(local.day)];
  const closing = hours.close.split(":").map(Number);
  const start = isOpen ? new Date(now.getTime() + 20 * 60000) : TZDate.tz(timeZone, year, month, day, ...hours.open.split(":").map(Number) as [number, number]);
  const startParts = londonParts(start);
  let minute = Number(startParts.minute);
  let hour = Number(startParts.hour);
  minute = Math.ceil(minute / 15) * 15;
  if (minute === 60) { minute = 0; hour += 1; }
  const first = TZDate.tz(timeZone, year, month, day, hour, minute);
  const last = TZDate.tz(timeZone, year, month, day, closing[0]!, closing[1]!);
  const count = (dbCount: string) => database().prepare("SELECT COUNT(*) as count FROM orders WHERE pickup_at = ? AND status != 'collected'").get(dbCount) as { count: number };
  const slots: { value: string; label: string; full: boolean }[] = [];
  for (let cursor = new Date(first); cursor.getTime() < last.getTime() - 30 * 60000; cursor = new Date(cursor.getTime() + 15 * 60000)) {
    if (cursor.getTime() < now.getTime() + 20 * 60000) continue;
    const value = cursor.toISOString();
    const label = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(cursor);
    slots.push({ value, label, full: count(value).count >= 5 });
  }
  return { open: !!isOpen, slots, message: isOpen ? "" : `We are closed right now. Online orders open again at ${nextOpeningPhrase(now).replace("today at ", "").replace("tomorrow at ", "")}.` };
}

export function getDb() { return database(); }
