import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";
import { startClientSession } from "@/lib/auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const email = String(body.email ?? "").trim().toLowerCase();
  const code = String(body.code ?? "").trim().toUpperCase().replace(/\s/g, "");
  const rows = await query<{ id: number; code_hash: string; active: boolean }>(
    "SELECT id, code_hash, active FROM clients WHERE email = $1",
    [email],
  );
  const row = rows[0];
  const ok = row && row.active && (await bcrypt.compare(code, row.code_hash));
  if (!ok) return NextResponse.json({ error: "האימייל או קוד הגישה לא נכונים" }, { status: 401 });
  await startClientSession(row.id);
  return NextResponse.json({ ok: true });
}
