import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireClient } from "@/lib/guard";

export async function PUT(req: Request) {
  const g = await requireClient({ needProfile: true });
  if (g instanceof NextResponse) return g;
  const body = await req.json().catch(() => ({}));
  const voice = String(body.voice ?? "").trim().slice(0, 12000);
  const business = String(body.business ?? "").trim().slice(0, 12000);
  if (!voice || !business) return NextResponse.json({ error: "שני השדות צריכים תוכן" }, { status: 400 });
  await query("UPDATE profiles SET voice = $1, business = $2, updated_at = NOW() WHERE client_id = $3", [
    voice,
    business,
    g.client.id,
  ]);
  return NextResponse.json({ ok: true });
}
