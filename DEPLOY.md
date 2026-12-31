# Portfolio studio setup

The public portfolio builds with the included content when there is no database. Sign-in and message delivery require configuration. Keep secrets out of git. Use separate databases and Google clients for development and production.

## Configure the site

Copy `.env.example` to `.env.local` locally. In Vercel, set the corresponding variables in **Project → Settings → Environment Variables** before building. Give production secrets only to trusted production deployments.

| Setting | Value |
| --- | --- |
| `SITE_URL` | Public origin, including HTTPS. Use `http://localhost:3000` locally. |
| `DATABASE_URL` | PostgreSQL URL for a dedicated portfolio database. Use a pooled TLS connection on Vercel. |
| `GOOGLE_CLIENT_ID` | Web application client ID from [Google Auth Platform](https://console.cloud.google.com/auth/clients). |
| `ADMIN_EMAIL` | Exact primary Google account address. |
| `RECOVERY_EMAIL` | Exact second Google account address. This account has the same full permissions. |
| `GMAIL_USER` | Full Gmail address used to send contact codes. Visitors see this address. |
| `GMAIL_APP_PASSWORD` | [App password](https://myaccount.google.com/apppasswords) for that Gmail account. Keep it server-side. |

1. In the dedicated Supabase project's SQL Editor, run [schema.sql](schema.sql). Rerun it on existing installations to enable row level security on the five tables. Use the table owner for server access. In Connect, copy the transaction pooler URL (port 6543), replace the entire password placeholder including brackets with the URL-encoded password and append `?sslmode=verify-full&sslrootcert=lib/supabase-ca.crt`. The bundled [Supabase public CA](https://supabase.com/docs/guides/platform/ssl-enforcement) verifies the pooler certificate. Replace it when Supabase rotates its CA. Keep the Data API disabled if unused.
2. In Google Auth Platform, configure the consent screen, add both owners as test users if the app is in testing, and create a Web application client. Register the site's exact origin under **Authorized JavaScript origins**. Register the local origin on the development client. The Google button uses a JavaScript callback and [server-side ID token verification](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token). No client secret is used. Use Gmail or Google Workspace accounts for both owners.
3. Enable [2-Step Verification and app passwords](https://support.google.com/accounts/answer/185833) for a dedicated Gmail sender. Use the generated 16-character app password. The server connects to Gmail over TLS on port 465 to send codes. Messages stay in PostgreSQL. Changing the Google account password revokes existing app passwords.
4. Run `npm ci`, `npm test` (Node 24), then `npm run build` and `npm start` locally. For development use `npm run dev`. On Vercel redeploy after adding variables.

## Verify before sharing

- Open `/admin` and sign in separately with both accounts. Sign out after each check. A third account must be denied. Sessions expire after eight hours. Login allows five attempts per ten minutes per Vercel client IP. Outside Vercel, each IP-based limit uses a single shared bucket.
- Edit the profile, **Save draft**, and **Preview**. Check that a signed-out browser still sees the previous version. **Publish** updates the homepage and case studies. A hidden project stays out of the published copy. Draft backup files can contain private work.
- Open **Contact** on a phone. Test a Gmail and an Outlook.com mailbox you control. Enter a six-digit code within ten minutes. Five failed guesses exhaust the code. Confirm the message and verified address appear in **Contact inbox**. Code requests are capped at three per mailbox and eight per IP per ten minutes, plus 90 across the site per 24 hours.
- In **Skills**, add a specialty and enter skill names. The editor keeps groups and case study references for your own use. The public About section shows only the skill names in a scrolling row.

## Supabase media uploads

1. Create a dedicated [public Storage bucket](https://supabase.com/docs/guides/storage/serving/downloads) named `portfolio-media`. Allow `video/mp4`, `video/webm`, `image/jpeg`, `image/png` and `image/webp`. Set the bucket limit to 50 MiB. Keep anonymous writes disabled.
2. In the project's [S3 configuration](https://supabase.com/docs/guides/storage/s3/authentication), enable S3, generate a key pair and copy these values into the server environment. S3 keys bypass Storage policies. Never expose them with a `NEXT_PUBLIC_` prefix.

   | Setting | Value |
   | --- | --- |
   | `SUPABASE_S3_ENDPOINT` | Full endpoint ending in `/storage/v1/s3` |
   | `SUPABASE_S3_REGION` | Region from the S3 configuration |
   | `SUPABASE_S3_ACCESS_KEY_ID` | S3 access key ID |
   | `SUPABASE_S3_SECRET_ACCESS_KEY` | S3 secret access key |
   | `SUPABASE_MEDIA_BUCKET` | `portfolio-media` or your bucket name |

3. Restart the server. In **Media library**, pick a project's video (up to 50 MiB) or poster (up to 5 MiB). The browser uploads directly using an owner-authorized PUT URL valid for two minutes. Check **View**, **Save draft**, then **Preview** before publishing. A poster can also stand alone.
4. Files are accessible to anyone with the public URL as soon as the upload completes. Replacing or detaching a file leaves the previous object intact for published pages and backups. Delete unused files manually in Storage only after checking references. Backups contain links, not file contents. Keep existing files under `public/` available until they have been replaced.

For local Supabase, use the endpoint and credentials from `supabase status` with region `local`. Local links only work while that local server is running. Re-upload to the hosted bucket before publishing to production.
