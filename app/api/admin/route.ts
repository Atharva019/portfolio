import { revalidatePath } from "next/cache";
import { validRequest, currentOwner, error } from "@/lib/auth";
import { db, visible } from "@/lib/store";
import { portfolio } from "@/lib/content";

export async function GET(req: Request) {
  if (!await currentOwner()) return error("Sign in again.", 401);
  const before = Number(new URL(req.url).searchParams.get("before") || 2147483647);
  if (!Number.isSafeInteger(before)) return error("Invalid page.", 400);
  const messages = await db()`select id, email, body, created from portfolio_messages
    where id < ${before} order by id desc limit 30`;
  return Response.json(messages, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(req: Request) {
  if (!validRequest(req)) return error("Invalid request.", 403);
  if (!await currentOwner()) return error("Sign in again.", 401);
  const body = await req.json().catch(() => null);
  if (!Number.isSafeInteger(body?.revision) || typeof body.publish !== "boolean")
    return error("Invalid draft.", 400);
  const parsed = portfolio.safeParse(body.content);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return error(`${issue.path.join(" → ")} · ${issue.message}`, 400);
  }
  const data = JSON.stringify(parsed.data);
  if (Buffer.byteLength(data) > 500000 || data.includes("\\u0000")) return error("Invalid or oversized draft (500 KB maximum).", 400);
  const [row] = await db()`update portfolio_content set revision = revision + 1,
    draft = ${data}::text::jsonb,
    published = case when ${body.publish} then ${JSON.stringify(visible(parsed.data))}::text::jsonb else published end
    where revision = ${body.revision} returning revision`;
  if (!row) return error("A newer draft exists. Export your edits before reloading.", 409);
  if (body.publish) revalidatePath("/", "layout");
  return Response.json({ revision: row.revision });
}
