import { NextResponse } from "next/server";
import { currentClient } from "@/lib/auth";
import { MetaError, disconnect, getConnection, listPages, selectPage } from "@/lib/meta";

/** POST { action: "select", pageId } | { action: "disconnect" } */
export async function POST(req: Request) {
  const client = await currentClient();
  if (!client) return NextResponse.json({ error: "צריך להתחבר מחדש" }, { status: 401 });
  const body = await req.json().catch(() => ({}));

  if (body.action === "disconnect") {
    await disconnect(client.id);
    return NextResponse.json({ ok: true });
  }

  if (body.action === "select") {
    const conn = await getConnection(client.id);
    if (!conn) return NextResponse.json({ error: "אין חיבור פעיל" }, { status: 400 });
    try {
      const page = (await listPages(conn.user_token)).find((p) => p.id === String(body.pageId));
      if (!page) return NextResponse.json({ error: "העמוד לא נמצא" }, { status: 404 });
      await selectPage(client.id, page);
      return NextResponse.json({ ok: true });
    } catch (e) {
      return NextResponse.json({ error: e instanceof MetaError ? e.message : "שגיאה" }, { status: 502 });
    }
  }

  return NextResponse.json({ error: "פעולה לא מוכרת" }, { status: 400 });
}
