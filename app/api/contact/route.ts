import { validRequest, clientIP, hash, limited, error } from "@/lib/auth";
import { db } from "@/lib/store";
import { z } from "zod";

const submission = z.object({
  challenge: z.string().regex(/^[\w-]{43}$/),
  code: z.string().regex(/^\d{6}$/),
  message: z.string().trim().min(1).max(3000).regex(/^[^\0]+$/),
});

export async function POST(req: Request) {
  if (!validRequest(req)) return error("Invalid request.", 403);
  const parsed = submission.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return error("Enter the six-digit code and a message.", 400);
  if (!process.env.DATABASE_URL) return error("Messaging is unavailable.", 503);
  if (await limited("verify:" + clientIP(req), 25, 600)) return error("Try again in 10 minutes.", 429);
  const { challenge, code, message } = parsed.data;
  const digest = hash(challenge + code);
  // Consume a valid code and deliver exactly once, even with simultaneous submits.
  const [sent] = await db()`with attempt as (
    update portfolio_codes set attempts = case when digest = ${digest} then 5 else attempts + 1 end
    where challenge = ${hash(challenge)} and attempts < 5 and expires > now()
    returning email, digest
  ) insert into portfolio_messages (email, body)
    select email, ${message} from attempt where digest = ${digest} returning id`;
  if (!sent) return error("Invalid or expired code. Check the code or request a new one.", 401);
  return Response.json({ ok: true }, { status: 201 });
}
