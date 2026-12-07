import { NextResponse } from "next/server";
import { query } from "@/lib/db";

const clip = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const name = clip(body.name, 120);
  const email = clip(body.email, 200);
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
    return NextResponse.json({ error: "חסר שם או אימייל תקין" }, { status: 400 });
  await query("INSERT INTO leads (name, email, phone, business, message) VALUES ($1, $2, $3, $4, $5)", [
    name,
    email,
    clip(body.phone, 40),
    clip(body.business, 200),
    clip(body.message, 2000),
  ]);
  return NextResponse.json({ ok: true });
}
