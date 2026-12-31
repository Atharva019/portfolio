import { randomUUID } from "node:crypto";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { currentOwner, validRequest, error, limited } from "@/lib/auth";
import { uploadSpec } from "@/lib/media";

export async function POST(req: Request) {
  if (!validRequest(req)) return error("Invalid request.", 403);
  const owner = await currentOwner();
  if (!owner) return error("Sign in again.", 401);
  const input = await req.json().catch(() => null);
  const spec = typeof input?.type === "string" && uploadSpec(input.type, input.size);
  if (!spec) return error("Choose a supported file within the size limit.", 400);
  const {
    SUPABASE_S3_ENDPOINT: endpoint, SUPABASE_S3_REGION: region,
    SUPABASE_S3_ACCESS_KEY_ID: accessKeyId, SUPABASE_S3_SECRET_ACCESS_KEY: secretAccessKey,
    SUPABASE_MEDIA_BUCKET: bucket,
  } = process.env;
  if (!endpoint || !region || !accessKeyId || !secretAccessKey || !bucket)
    return error("Set up Supabase Storage before uploading. See DEPLOY.md.", 503);
  if (await limited("uploads:" + owner, 60, 600)) return error("Try again in 10 minutes.", 429);

  const client = new S3Client({
    endpoint, region, forcePathStyle: true, requestChecksumCalculation: "WHEN_REQUIRED",
    credentials: { accessKeyId, secretAccessKey },
  });
  const key = `projects/${randomUUID()}.${spec.extension}`;
  const command = new PutObjectCommand({
    Bucket: bucket, Key: key, ContentType: spec.type, ContentLength: spec.size,
  });
  const uploadUrl = await getSignedUrl(client, command, {
    expiresIn: 120, signableHeaders: new Set(["content-type", "content-length"]),
  });
  const origin = new URL(endpoint).origin.replace(".storage.supabase.co", ".supabase.co");
  const publicUrl = `${origin}/storage/v1/object/public/${bucket}/${key}`;
  return Response.json({ uploadUrl, publicUrl }, { headers: { "Cache-Control": "no-store" } });
}
