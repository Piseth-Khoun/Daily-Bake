import { NextResponse } from "next/server";
import { getSlots } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(getSlots(), { headers: { "Cache-Control": "no-store" } });
}
