# Deploy

Target: **Vercel** (free tier). Next.js is zero-config there — no `vercel.json`, no build settings to set. `npm run build` is the CI gate; if it passes locally it deploys.

## One-time setup

```bash
git init && git add -A && git commit -m "Portfolio: hero"   # if not already a repo
npm i -g vercel        # or use the dashboard import instead
vercel login
```

## Ship it

**CLI (fastest):**
```bash
vercel          # first run links the project + gives a preview URL
vercel --prod   # promote to your live domain
```

**Or dashboard:** push to GitHub → vercel.com → *Add New → Project* → import the repo. Every push to the default branch auto-deploys to prod; other branches get preview URLs.

## Before it's actually "live"

- **`metadataBase` in [app/layout.tsx](app/layout.tsx)** is a placeholder (`https://atharva.dev`). Set it to the real production URL (the `*.vercel.app` domain or a custom one) so OG/canonical URLs resolve.
- **OG image** — none yet. Add `app/opengraph-image.png` (1200×630) and Next wires it automatically.
- **Contact form** — not built. When it exists it needs Formspree or Resend; add the key as a Vercel env var (`vercel env add`), not in code.
- **Custom domain** (optional, only paid item) — add it under Project → Settings → Domains, then repoint DNS.

## Env vars

None required today. Add per-service later with `vercel env add <NAME>` (or the dashboard) and `vercel env pull .env.local` to sync locally.
