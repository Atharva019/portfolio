import { createHash, randomBytes } from "node:crypto";
import { OAuth2Client } from "google-auth-library";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { db } from "./store";

const google = new OAuth2Client();
const sessionName = "portfolio-owner";
const owners = [process.env.ADMIN_EMAIL, process.env.RECOVERY_EMAIL]
  .map(email => email?.trim().toLowerCase()).filter(Boolean);
export const hash = (value: string) => createHash("sha256").update(value).digest("hex");
export const error = (message: string, status: number) => NextResponse.json({ error: message }, { status });

export function validRequest(req: Request) {
  const host = req.headers.get("host");
  const origin = req.headers.get("origin");
  if (!host || req.headers.get("content-type")?.split(";")[0] !== "application/json") return false;
  const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
  return origin === `https://${host}` || (local && origin === `http://${host}`);
}

export async function currentOwner() {
  const token = (await cookies()).get(sessionName)?.value;
  if (!owners.length || !token || !process.env.DATABASE_URL) return null;
  const [row] = await db()`select email from portfolio_sessions
    where token = ${hash(token)} and expires > now()`;
  return row && owners.includes(row.email) ? row.email as string : null;
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(sessionName)?.value;
  if (token) await db()`delete from portfolio_sessions where token = ${hash(token)}`;
  jar.delete(sessionName);
}

export function clientIP(req: Request) {
  return process.env.VERCEL ? req.headers.get("x-vercel-forwarded-for") : "local";
}

export async function limited(key: string, limit: number, seconds: number) {
  await db()`delete from portfolio_limits where expires <= now()`;
  const [row] = await db()`insert into portfolio_limits as counts (key, hits, expires)
    values (${hash(key)}, 1, now() + ${seconds} * interval '1 second')
    on conflict (key) do update set
      hits = case when counts.expires <= now() then 1 else counts.hits + 1 end,
      expires = case when counts.expires <= now() then excluded.expires else counts.expires end
    returning hits`;
  return row.hits > limit;
}

export async function verify(req: Request) {
  if (!validRequest(req)) return error("Invalid request.", 403);
  const audience = process.env.GOOGLE_CLIENT_ID;
  if (!audience || !process.env.DATABASE_URL || !owners.length)
    return error("Google verification is not configured.", 503);

  if (await limited(`login:${clientIP(req)}`, 5, 600))
    return error("Too many attempts. Try again in 10 minutes.", 429);

  const body = await req.json().catch(() => null);
  const idToken = body?.credential;
  if (typeof idToken !== "string" || !idToken || idToken.length > 8192)
    return error("Verify your email with Google.", 401);
  const ticket = await google.verifyIdToken({ idToken, audience }).catch(() => null);
  const claims = ticket?.getPayload();
  const email = claims?.email?.toLowerCase();
  if (!email || !claims?.email_verified || !claims.sub || (!email.endsWith("@gmail.com") && !claims.hd))
    return error("Verify again with Gmail or Google Workspace.", 401);
  if (!owners.includes(email)) return error("This account does not have access.", 403);
  if (await limited("credential:" + idToken, 1, 7200)) return error("Please verify again.", 401);
  return { email };
}

export async function startSession(email: string) {
  const token = randomBytes(32).toString("base64url");
  await db()`delete from portfolio_sessions where expires <= now()`;
  await db()`insert into portfolio_sessions values (${hash(token)}, ${email}, now() + interval '8 hours')`;
  (await cookies()).set(sessionName, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 28800, path: "/",
  });
}
