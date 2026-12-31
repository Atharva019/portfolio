import { randomBytes, randomInt } from "node:crypto";
import { metric } from "@vercel/functions";
import { sendCode } from "@/lib/mail";
import { contactAddress } from "@/lib/content";
import { clientIP, error, hash, limited, validRequest } from "@/lib/auth";
import { db } from "@/lib/store";

export async function POST(req: Request) {
  if (!validRequest(req)) return error("Invalid request.", 403);
  const body = await req.json().catch(() => null);
  const parsed = contactAddress.safeParse(body?.email);
  if (!parsed.success) return error("Enter a Gmail or Outlook.com address.", 400);
  const user = process.env.GMAIL_USER?.trim();
  const password = process.env.GMAIL_APP_PASSWORD?.trim();
  if (!user || !password || !process.env.DATABASE_URL)
    return error("Verification is unavailable. Please use your email app.", 503);
  const email = parsed.data;
  const recipient = email.replace(/\+[^@]*/, "");
  const key = email.endsWith("@gmail.com") ? recipient.split("@")[0].replaceAll(".", "") + "@gmail.com" : recipient;
  if (await limited("codes:" + clientIP(req), 8, 600) || await limited("mail:" + key, 3, 600)
      || await limited("delivery", 90, 86400))
    return error("Too many requests. Try later or use your email app.", 429);

  const challenge = randomBytes(32).toString("base64url");
  const code = String(randomInt(100000, 1000000));
  await db()`delete from portfolio_codes where expires <= now()`;
  await db()`insert into portfolio_codes (challenge,email,digest)
    values (${hash(challenge)}, ${email}, ${hash(challenge + code)})`;
  const start = performance.now();
  const sent = await sendCode(user, password, email, code).catch(() => false);
  metric("contact.smtp", 1, { outcome: sent ? "accepted" : "error" });
  metric("contact.smtp_ms", performance.now() - start);
  if (!sent) {
    await db()`delete from portfolio_codes where challenge = ${hash(challenge)}`;
    return error("Couldn’t send a code. Try later or use your email app.", 502);
  }
  return Response.json({ challenge });
}
