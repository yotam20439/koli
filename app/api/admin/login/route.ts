import { NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { startAdminSession } from "@/lib/auth";

const h = (s: string) => createHash("sha256").update(s).digest();

export async function POST(req: Request) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || expected === "change-me")
    return NextResponse.json({ error: "צריך להגדיר ADMIN_PASSWORD בהגדרות השרת" }, { status: 500 });
  const { password } = await req.json().catch(() => ({ password: "" }));
  if (!timingSafeEqual(h(String(password ?? "")), h(expected)))
    return NextResponse.json({ error: "סיסמה שגויה" }, { status: 401 });
  await startAdminSession();
  return NextResponse.json({ ok: true });
}
