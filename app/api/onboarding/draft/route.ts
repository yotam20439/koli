import { NextResponse } from "next/server";
import { currentClient } from "@/lib/auth";
import { query } from "@/lib/db";
import { QUESTIONS } from "@/lib/content";

/** Saves the questionnaire as the client types. Does not count toward the monthly quota. */
export async function PUT(req: Request) {
  const client = await currentClient();
  if (!client) return NextResponse.json({ error: "צריך להתחבר מחדש" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const answers: Record<string, string> = {};
  for (const q of QUESTIONS) answers[q.id] = String(body[q.id] ?? "").slice(0, 6000);
  const rows = await query<{ saved: string }>(
    `INSERT INTO questionnaire_drafts (client_id, answers, updated_at) VALUES ($1, $2, NOW())
     ON CONFLICT (client_id) DO UPDATE SET answers = $2, updated_at = NOW()
     RETURNING updated_at::text AS saved`,
    [client.id, JSON.stringify(answers)],
  );
  return NextResponse.json({ saved: rows[0].saved });
}
