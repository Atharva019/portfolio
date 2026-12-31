import { validRequest, logout, error } from "@/lib/auth";

export async function POST(req: Request) {
  if (!validRequest(req)) return error("Invalid request.", 403);
  await logout();
  return Response.json({ ok: true });
}
