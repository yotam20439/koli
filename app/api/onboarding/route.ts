import { NextResponse } from "next/server";
import { query, logGeneration } from "@/lib/db";
import { buildProfile } from "@/lib/ai";
import { QUESTIONS } from "@/lib/content";
import { failed, requireClient } from "@/lib/guard";

export const maxDuration = 60;

export async function POST(req: Request) {
  const g = await requireClient({ spend: true });
  if (g instanceof NextResponse) return g;
  const body = await req.json().catch(() => ({}));
  const answers: Record<string, string> = {};
  for (const q of QUESTIONS) answers[q.id] = String(body[q.id] ?? "").slice(0, 6000);
  const missing = QUESTIONS.filter((q) => q.required && !answers[q.id].trim());
  if (missing.length) return NextResponse.json({ error: `חסרה תשובה: ${missing[0].label}` }, { status: 400 });

  try {
    const { voice, business } = await buildProfile(answers);
    await query(
      `INSERT INTO profiles (client_id, answers, voice, business, updated_at) VALUES ($1, $2, $3, $4, NOW())
       ON CONFLICT (client_id) DO UPDATE SET answers = $2, voice = $3, business = $4, updated_at = NOW()`,
      [g.client.id, JSON.stringify(answers), voice, business],
    );
    await query("UPDATE clients SET business_name = $1 WHERE id = $2", [answers.business_name, g.client.id]);
    await logGeneration(g.client.id, "profile", { questions: QUESTIONS.length }, voice);
    await query("DELETE FROM questionnaire_drafts WHERE client_id = $1", [g.client.id]);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return failed(e);
  }
}
