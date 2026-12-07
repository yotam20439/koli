import "server-only";
import { open, seal } from "./crypto";
import { query } from "./db";

const V = process.env.META_GRAPH_VERSION || "v25.0";
const GRAPH = `https://graph.facebook.com/${V}`;

export const META_ENABLED = Boolean(process.env.META_APP_ID && process.env.META_APP_SECRET);

export const META_SCOPES = [
  "pages_show_list",
  "pages_read_engagement",
  "pages_manage_posts",
  "instagram_basic",
  "business_management",
].join(",");

export class MetaError extends Error {}

async function graph<T = any>(path: string, params: Record<string, string> = {}, method: "GET" | "POST" | "DELETE" = "GET"): Promise<T> {
  const url = new URL(path.startsWith("http") ? path : `${GRAPH}${path}`);
  const init: RequestInit = { method, cache: "no-store" };
  if (method === "GET" || method === "DELETE") for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  else init.body = new URLSearchParams(params);
  const res = await fetch(url, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) {
    console.error("Meta API error", path, data.error);
    const code = data.error?.code;
    if (code === 190) throw new MetaError("החיבור לפייסבוק פג. צריך להתחבר מחדש.");
    if (code === 10 || code === 200) throw new MetaError("אין הרשאה לפעולה הזו בעמוד. התחברו מחדש ואשרו את כל ההרשאות.");
    throw new MetaError(data.error?.message || "פייסבוק החזיר שגיאה");
  }
  return data as T;
}

// ---------- OAuth ----------

export function loginUrl(redirectUri: string, state: string) {
  const u = new URL(`https://www.facebook.com/${V}/dialog/oauth`);
  u.searchParams.set("client_id", process.env.META_APP_ID!);
  u.searchParams.set("redirect_uri", redirectUri);
  u.searchParams.set("state", state);
  u.searchParams.set("scope", META_SCOPES);
  u.searchParams.set("response_type", "code");
  return u.toString();
}

/** Code → short-lived user token → long-lived user token (about 60 days). */
export async function exchangeCode(code: string, redirectUri: string) {
  const short = await graph<{ access_token: string }>("/oauth/access_token", {
    client_id: process.env.META_APP_ID!,
    client_secret: process.env.META_APP_SECRET!,
    redirect_uri: redirectUri,
    code,
  });
  const long = await graph<{ access_token: string }>("/oauth/access_token", {
    grant_type: "fb_exchange_token",
    client_id: process.env.META_APP_ID!,
    client_secret: process.env.META_APP_SECRET!,
    fb_exchange_token: short.access_token,
  });
  return long.access_token;
}

export type MetaPage = { id: string; name: string; access_token: string; ig?: { id: string; username: string } };

/** Pages the user manages. Page tokens from a long-lived user token do not expire. */
export async function listPages(userToken: string): Promise<MetaPage[]> {
  const res = await graph<{ data: any[] }>("/me/accounts", {
    access_token: userToken,
    fields: "id,name,access_token,instagram_business_account{id,username}",
    limit: "100",
  });
  return res.data.map((p) => ({
    id: p.id,
    name: p.name,
    access_token: p.access_token,
    ig: p.instagram_business_account ? { id: p.instagram_business_account.id, username: p.instagram_business_account.username } : undefined,
  }));
}

// ---------- Stored connection ----------

export type Connection = {
  client_id: number;
  user_token: string;
  page_id: string | null;
  page_name: string | null;
  page_token: string | null;
  ig_user_id: string | null;
  ig_username: string | null;
};

export async function getConnection(clientId: number): Promise<Connection | null> {
  const rows = await query<any>("SELECT * FROM meta_connections WHERE client_id = $1", [clientId]);
  const r = rows[0];
  if (!r) return null;
  return {
    ...r,
    user_token: open(r.user_token),
    page_token: r.page_token ? open(r.page_token) : null,
  };
}

export async function saveUserToken(clientId: number, userToken: string) {
  await query(
    `INSERT INTO meta_connections (client_id, user_token) VALUES ($1, $2)
     ON CONFLICT (client_id) DO UPDATE SET user_token = $2, page_id = NULL, page_name = NULL, page_token = NULL,
       ig_user_id = NULL, ig_username = NULL, updated_at = NOW()`,
    [clientId, seal(userToken)],
  );
}

export async function selectPage(clientId: number, page: MetaPage) {
  await query(
    `UPDATE meta_connections SET page_id = $2, page_name = $3, page_token = $4, ig_user_id = $5, ig_username = $6, updated_at = NOW()
     WHERE client_id = $1`,
    [clientId, page.id, page.name, seal(page.access_token), page.ig?.id ?? null, page.ig?.username ?? null],
  );
}

export async function disconnect(clientId: number) {
  await query("DELETE FROM meta_connections WHERE client_id = $1", [clientId]);
}

// ---------- Reading posts ----------

export type SocialPost = {
  id: string;
  network: "facebook" | "instagram";
  text: string;
  created: string;
  url: string;
  likes: number;
  comments: number;
  shares?: number;
  mediaType?: string;
};

export async function facebookPosts(c: Connection, limit = 15): Promise<SocialPost[]> {
  if (!c.page_id || !c.page_token) return [];
  const res = await graph<{ data: any[] }>(`/${c.page_id}/published_posts`, {
    access_token: c.page_token,
    fields: "id,message,created_time,permalink_url,shares,reactions.summary(total_count).limit(0),comments.summary(total_count).limit(0)",
    limit: String(limit),
  });
  return res.data
    .filter((p) => p.message)
    .map((p) => ({
      id: p.id,
      network: "facebook" as const,
      text: p.message,
      created: p.created_time,
      url: p.permalink_url,
      likes: p.reactions?.summary?.total_count ?? 0,
      comments: p.comments?.summary?.total_count ?? 0,
      shares: p.shares?.count ?? 0,
    }));
}

export async function instagramPosts(c: Connection, limit = 15): Promise<SocialPost[]> {
  if (!c.ig_user_id || !c.page_token) return [];
  const res = await graph<{ data: any[] }>(`/${c.ig_user_id}/media`, {
    access_token: c.page_token,
    fields: "id,caption,timestamp,permalink,like_count,comments_count,media_type",
    limit: String(limit),
  });
  return res.data
    .filter((p) => p.caption)
    .map((p) => ({
      id: p.id,
      network: "instagram" as const,
      text: p.caption,
      created: p.timestamp,
      url: p.permalink,
      likes: p.like_count ?? 0,
      comments: p.comments_count ?? 0,
      mediaType: p.media_type,
    }));
}

// ---------- Scheduling on Facebook ----------

/** Creates a scheduled (unpublished) Page post. Meta requires a time at least 10 minutes ahead. */
export async function scheduleFacebookPost(c: Connection, message: string, when: Date) {
  if (!c.page_id || !c.page_token) throw new MetaError("לא נבחר עמוד פייסבוק");
  const res = await graph<{ id: string }>(
    `/${c.page_id}/feed`,
    {
      access_token: c.page_token,
      message,
      published: "false",
      scheduled_publish_time: String(Math.floor(when.getTime() / 1000)),
    },
    "POST",
  );
  return res.id;
}

export async function deleteFacebookPost(c: Connection, postId: string) {
  if (!c.page_token) throw new MetaError("לא נבחר עמוד פייסבוק");
  await graph(`/${postId}`, { access_token: c.page_token }, "DELETE");
}
