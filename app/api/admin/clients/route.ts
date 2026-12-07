import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";
import { isAdmin, newAccessCode } from "@/lib/auth";

/**
 * Create a client, or issue a new access code for an existing one ({ resetId }).
 * The plain code is returned once and never stored.
 */
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "אין הרשאה" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const code = newAccessCode();
  const hash = await bcrypt.hash(code, 10);

  if (body.resetId) {
    const rows = await query<{ email: string }>("UPDATE clients SET code_hash = $1 WHERE id = $2 RETURNING email", [
      hash,
      Number(body.resetId),
    ]);
    if (!rows[0]) return NextResponse.json({ error: "לקוח לא נמצא" }, { status: 404 });
    return NextResponse.json({ email: rows[0].email, code });
  }

  if (body.toggleId) {
    await query("UPDATE clients SET active = NOT active WHERE id = $1", [Number(body.toggleId)]);
    return NextResponse.json({ ok: true });
  }

  const email = String(body.email ?? "").trim().toLowerCase();
  const name = String(body.name ?? "").trim();
  const quota = Number(body.quota) || Number(process.env.DEFAULT_MONTHLY_QUOTA) || 60;
  if (!name || !email.includes("@")) return NextResponse.json({ error: "חסר שם או אימייל" }, { status: 400 });
  const exists = await query("SELECT 1 FROM clients WHERE email = $1", [email]);
  if (exists.length) return NextResponse.json({ error: "כבר יש לקוח עם האימייל הזה" }, { status: 409 });
  await query("INSERT INTO clients (email, name, code_hash, monthly_quota) VALUES ($1, $2, $3, $4)", [
    email,
    name,
    hash,
    quota,
  ]);
  return NextResponse.json({ email, code });
}
