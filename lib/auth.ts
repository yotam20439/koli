import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { getClient } from "./db";

const CLIENT_COOKIE = "koli_session";
const ADMIN_COOKIE = "koli_admin";

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) throw new Error("SESSION_SECRET must be set (16+ characters)");
  return new TextEncoder().encode(s);
}

async function sign(payload: Record<string, unknown>, days: number) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${days}d`)
    .sign(secret());
}

async function verify(token: string | undefined) {
  if (!token) return null;
  try {
    return (await jwtVerify(token, secret())).payload;
  } catch {
    return null;
  }
}

const cookieOpts = (days: number) => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: days * 86400,
});

export async function startClientSession(clientId: number) {
  (await cookies()).set(CLIENT_COOKIE, await sign({ cid: clientId }, 30), cookieOpts(30));
}

export async function endClientSession() {
  (await cookies()).delete(CLIENT_COOKIE);
}

export async function currentClient() {
  const payload = await verify((await cookies()).get(CLIENT_COOKIE)?.value);
  if (!payload || typeof payload.cid !== "number") return null;
  const client = await getClient(payload.cid);
  return client && client.active ? client : null;
}

export async function startAdminSession() {
  (await cookies()).set(ADMIN_COOKIE, await sign({ admin: true }, 7), cookieOpts(7));
}

export async function isAdmin() {
  const payload = await verify((await cookies()).get(ADMIN_COOKIE)?.value);
  return payload?.admin === true;
}

/** Signed, short-lived OAuth state that binds the Meta callback to the logged-in client. */
export async function oauthState(clientId: number) {
  return sign({ cid: clientId, purpose: "meta" }, 1);
}

export async function readOauthState(state: string) {
  const p = await verify(state);
  return p?.purpose === "meta" && typeof p.cid === "number" ? p.cid : null;
}

/** 8-character access code without look-alike characters. */
export function newAccessCode() {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}
