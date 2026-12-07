import { NextResponse } from "next/server";
import { currentClient } from "@/lib/auth";
import { query } from "@/lib/db";
import { MetaError, deleteFacebookPost, getConnection, scheduleFacebookPost } from "@/lib/meta";

type Draft = { id: number; text: string; status: string; fb_post_id: string | null };

async function own(clientId: number, id: unknown) {
  const rows = await query<Draft>("SELECT id, text, status, fb_post_id FROM drafts WHERE id = $1 AND client_id = $2", [
    Number(id),
    clientId,
  ]);
  return rows[0] ?? null;
}

/**
 * POST { action: "create", text, source? } | { action: "update", id, text } | { action: "delete", id }
 *      { action: "schedule", id, at (ISO) } | { action: "unschedule", id }
 */
export async function POST(req: Request) {
  const client = await currentClient();
  if (!client) return NextResponse.json({ error: "צריך להתחבר מחדש" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const text = String(body.text ?? "").trim().slice(0, 8000);

  try {
    if (body.action === "create") {
      if (!text) return NextResponse.json({ error: "הטיוטה ריקה" }, { status: 400 });
      const rows = await query<{ id: number }>("INSERT INTO drafts (client_id, text, source) VALUES ($1, $2, $3) RETURNING id", [
        client.id,
        text,
        String(body.source ?? "writer").slice(0, 20),
      ]);
      return NextResponse.json({ id: rows[0].id });
    }

    const draft = await own(client.id, body.id);
    if (!draft) return NextResponse.json({ error: "הטיוטה לא נמצאה" }, { status: 404 });

    if (body.action === "update") {
      if (draft.status === "scheduled") return NextResponse.json({ error: "קודם בטלו את התזמון, ואז ערכו" }, { status: 400 });
      if (!text) return NextResponse.json({ error: "הטיוטה ריקה" }, { status: 400 });
      await query("UPDATE drafts SET text = $1, updated_at = NOW() WHERE id = $2", [text, draft.id]);
      return NextResponse.json({ ok: true });
    }

    if (body.action === "delete") {
      if (draft.status === "scheduled" && draft.fb_post_id) {
        const conn = await getConnection(client.id);
        if (conn) await deleteFacebookPost(conn, draft.fb_post_id);
      }
      await query("DELETE FROM drafts WHERE id = $1", [draft.id]);
      return NextResponse.json({ ok: true });
    }

    if (body.action === "schedule") {
      const at = new Date(String(body.at ?? ""));
      const min = Date.now() + 15 * 60_000;
      const max = Date.now() + 30 * 86_400_000;
      if (isNaN(at.getTime()) || at.getTime() < min || at.getTime() > max)
        return NextResponse.json({ error: "אפשר לתזמן בין 15 דקות ל-30 יום מעכשיו" }, { status: 400 });
      const conn = await getConnection(client.id);
      if (!conn?.page_id) return NextResponse.json({ error: "צריך קודם לחבר עמוד פייסבוק" }, { status: 400 });
      const postId = await scheduleFacebookPost(conn, draft.text, at);
      await query("UPDATE drafts SET status = 'scheduled', fb_post_id = $1, scheduled_at = $2, updated_at = NOW() WHERE id = $3", [
        postId,
        at.toISOString(),
        draft.id,
      ]);
      return NextResponse.json({ ok: true });
    }

    if (body.action === "unschedule") {
      const conn = await getConnection(client.id);
      if (conn && draft.fb_post_id) await deleteFacebookPost(conn, draft.fb_post_id);
      await query("UPDATE drafts SET status = 'draft', fb_post_id = NULL, scheduled_at = NULL, updated_at = NOW() WHERE id = $1", [
        draft.id,
      ]);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "פעולה לא מוכרת" }, { status: 400 });
  } catch (e) {
    if (e instanceof MetaError) return NextResponse.json({ error: e.message }, { status: 502 });
    console.error(e);
    return NextResponse.json({ error: "משהו השתבש" }, { status: 500 });
  }
}
