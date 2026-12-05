import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

const cookieName = "sprig_staff";
const secret = () => process.env.STAFF_PIN || "";
function signature(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("hex");
}

export function staffCookieValue() {
  const payload = `${Date.now()}`;
  return `${payload}.${signature(payload)}`;
}

export function isStaff(request: NextRequest) {
  const pin = secret();
  const value = request.cookies.get(cookieName)?.value;
  if (!pin || !value) return false;
  const [payload, received] = value.split(".");
  if (!payload || !received || Date.now() - Number(payload) > 12 * 60 * 60 * 1000) return false;
  const expected = signature(payload);
  const left = Buffer.from(received);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

export { cookieName };
