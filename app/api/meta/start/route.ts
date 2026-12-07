import { NextResponse } from "next/server";
import { currentClient, oauthState } from "@/lib/auth";
import { META_ENABLED, loginUrl } from "@/lib/meta";

export async function GET(req: Request) {
  const client = await currentClient();
  if (!client) return NextResponse.redirect(new URL("/login", req.url));
  if (!META_ENABLED) return NextResponse.redirect(new URL("/app/page-posts?error=disabled", req.url));
  const redirectUri = new URL("/api/meta/callback", req.url).toString();
  return NextResponse.redirect(loginUrl(redirectUri, await oauthState(client.id)));
}
