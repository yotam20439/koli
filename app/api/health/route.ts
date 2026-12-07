import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { DEMO_MODE } from "@/lib/ai";
import { META_ENABLED } from "@/lib/meta";

export const dynamic = "force-dynamic";

/** Public status check: reports which parts are configured. Never returns secrets. */
export async function GET() {
  let db = "ok";
  try {
    await query("SELECT 1");
  } catch {
    db = "error";
  }
  return NextResponse.json({
    db,
    ai: DEMO_MODE ? "demo" : "live",
    meta: META_ENABLED ? "on" : "off",
    session: (process.env.SESSION_SECRET?.length ?? 0) >= 16 ? "ok" : "missing",
    admin: process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD !== "change-me" ? "ok" : "missing",
  });
}
