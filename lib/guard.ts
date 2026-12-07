import "server-only";
import { NextResponse } from "next/server";
import { currentClient } from "./auth";
import { getProfile, usedThisMonth, type Client, type Profile } from "./db";

type Ok = { client: Client; profile: Profile | null; used: number };

/** For API routes: returns the logged-in client or an error response. */
export async function requireClient(opts: { needProfile?: boolean; spend?: boolean } = {}): Promise<Ok | NextResponse> {
  const client = await currentClient();
  if (!client) return NextResponse.json({ error: "צריך להתחבר מחדש" }, { status: 401 });
  const profile = await getProfile(client.id);
  if (opts.needProfile && !profile)
    return NextResponse.json({ error: "צריך קודם למלא את השאלון" }, { status: 400 });
  const used = await usedThisMonth(client.id);
  if (opts.spend && used >= client.monthly_quota)
    return NextResponse.json(
      { error: `הגעת למכסה החודשית (${client.monthly_quota} יצירות). היא מתאפסת בתחילת החודש.` },
      { status: 429 },
    );
  return { client, profile, used };
}

export function failed(e: unknown) {
  console.error(e);
  return NextResponse.json({ error: "היצירה נכשלה. נסו שוב בעוד רגע." }, { status: 500 });
}
