import { startSession, verify } from "@/lib/auth";

export async function POST(req: Request) {
  const result = await verify(req);
  if (result instanceof Response) return result;
  await startSession(result.email);
  return Response.json({ ok: true });
}
