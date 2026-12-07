import { NextResponse } from "next/server";
import { logGeneration } from "@/lib/db";
import { writePosts, refinePost, monthlyCalendar } from "@/lib/ai";
import { REFINES, TEMPLATES } from "@/lib/content";
import { failed, requireClient } from "@/lib/guard";

export const maxDuration = 60;

/** One endpoint for all writing actions: { action: "post" | "refine" | "calendar", ... } */
export async function POST(req: Request) {
  const g = await requireClient({ needProfile: true, spend: true });
  if (g instanceof NextResponse) return g;
  const profile = g.profile!;
  const body = await req.json().catch(() => ({}));

  try {
    if (body.action === "post") {
      const template = TEMPLATES.find((t) => t.id === body.template);
      const topic = String(body.topic ?? "").trim().slice(0, 500);
      if (!template || !topic) return NextResponse.json({ error: "בחרו סוג פוסט וכתבו נושא" }, { status: 400 });
      const notes = String(body.notes ?? "").slice(0, 1000);
      const versions = await writePosts(profile, template, topic, notes);
      await logGeneration(g.client.id, "post", { template: template.id, topic, notes }, versions.join("\n===\n"));
      return NextResponse.json({ versions, used: g.used + 1 });
    }

    if (body.action === "refine") {
      const refine = REFINES.find((r) => r.id === body.refine);
      const text = String(body.text ?? "").slice(0, 6000);
      if (!refine || !text) return NextResponse.json({ error: "בקשה לא תקינה" }, { status: 400 });
      const result = await refinePost(profile, text, refine.instruction);
      await logGeneration(g.client.id, "refine", { refine: refine.id }, result);
      return NextResponse.json({ text: result, used: g.used + 1 });
    }

    if (body.action === "calendar") {
      const month = String(body.month ?? "").slice(0, 40);
      const notes = String(body.notes ?? "").slice(0, 1000);
      if (!month) return NextResponse.json({ error: "בחרו חודש" }, { status: 400 });
      const text = await monthlyCalendar(profile, month, notes);
      await logGeneration(g.client.id, "calendar", { month, notes }, text);
      return NextResponse.json({ text, used: g.used + 1 });
    }

    return NextResponse.json({ error: "פעולה לא מוכרת" }, { status: 400 });
  } catch (e) {
    return failed(e);
  }
}
