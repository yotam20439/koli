import { NextResponse } from "next/server";
import { currentClient, readOauthState } from "@/lib/auth";
import { exchangeCode, listPages, saveUserToken, selectPage } from "@/lib/meta";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const back = (q: string) => NextResponse.redirect(new URL(`/app/page-posts?${q}`, req.url));

  const client = await currentClient();
  if (!client) return NextResponse.redirect(new URL("/login", req.url));
  if (url.searchParams.get("error")) return back("error=denied");

  const cid = await readOauthState(url.searchParams.get("state") ?? "");
  const code = url.searchParams.get("code");
  if (cid !== client.id || !code) return back("error=state");

  try {
    const redirectUri = new URL("/api/meta/callback", req.url).toString();
    const userToken = await exchangeCode(code, redirectUri);
    await saveUserToken(client.id, userToken);
    const pages = await listPages(userToken);
    if (pages.length === 0) return back("error=nopages");
    if (pages.length === 1) {
      await selectPage(client.id, pages[0]);
      return back("connected=1");
    }
    return back("choose=1");
  } catch (e) {
    console.error(e);
    return back("error=failed");
  }
}
