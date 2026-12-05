import { NextResponse } from "next/server";
import { readCounter } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({ items: readCounter(), updatedAt: new Date().toISOString() }, { headers: { "Cache-Control": "no-store" } });
}
