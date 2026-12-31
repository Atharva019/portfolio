# Adding a Project to the Portfolio

Open **/admin → Projects → Add project** after [setting up the studio](DEPLOY.md). Enter a unique lowercase slug, add the project details, and choose **Add case study** for a dedicated page. Check **Visible on publish**, save the draft, preview it and publish. Projects without case studies get a card only.

The code workflow below controls the initial content. After the first saved draft, edit that draft in the studio. After the first publish, the public pages read the published PostgreSQL snapshot. Editing `lib/projects.ts` does not overwrite stored content.

---

## Media Conventions

Use **Media library** or the project editor to upload a video and optional poster after [configuring Supabase S3](DEPLOY.md#supabase-media-uploads). Save the draft and preview the result. Files become public upon upload.

For the initial code-based content, bundled files in `/public/videos/` still work.
- **Format:** MP4 (H.264) or WebM, under ~3 MB per loop.
- **Naming convention:** kebab-case matching the project slug:
  - Video: `/videos/<slug>-promo.mp4` or `/videos/<slug>.mp4`
  - Poster (optional): `/images/<slug>-poster.webp`
- **Device Frame:**
  - `"phone"`: Portrait ratio (9:16 or 3:4) with simulated phone notch.
  - `"browser"`: Landscape ratio (4:3 or 16:9) with simulated minimal browser controls.
- **Placeholder Fallback:** If no video exists yet, an `overlay` array of HUD labels & coordinates can be provided. If neither exists, a clean fallback state is rendered automatically.

---

## Project Status

Every project includes a `status` field:
- `"published"`: Project appears on the homepage and gets a `/work/[slug]` route if a case study exists.
- `"draft"`: Project is saved in the codebase but omitted from navigation, homepage cards, and public routes until ready.

---

## Checklist for Adding a Project

1. [ ] Drop video demo into `/public/videos/<slug>.mp4` (if available).
2. [ ] Open `lib/projects.ts` and append a new `Project` object to the `projects` array.
3. [ ] Set `status: "draft"` while gathering content, or `"published"` when ready.
4. [ ] Run `npm run build` locally to verify static generation passes.
5. [ ] Check the live card on `/` and case study on `/work/<slug>` in the browser.

---

## Blank Template Entry

Copy and paste this template into the `projects` array in `lib/projects.ts`:

```typescript
  {
    slug: "my-project-slug",
    title: "Project Title",
    subtitle: "One-line subtitle explaining the system",
    kicker: "Discipline · Key Architectural Feature",
    desc: "2-3 sentences describing the system on the homepage card. Highlight what it does and the primary engineering accomplishment.",
    role: "Your Role (e.g. Sole Developer / AI Engineer)",
    timeframe: "Year or context (e.g. 2024 / Freelance)",
    status: "published", // "published" | "draft"
    stats: [
      { v: "Metric 1", l: "Label 1" },
      { v: "Metric 2", l: "Label 2" },
      { v: "Metric 3", l: "Label 3" },
    ],
    tags: ["Tech1", "Tech2", "Tech3"],
    frame: "browser", // "browser" | "phone"
    videoSrc: "/videos/my-project-slug.mp4", // optional
    repo: "https://github.com/Atharva019/my-project", // optional
    live: "https://my-project.vercel.app", // optional
    study: {
      lead: "High-impact one sentence summary for the case study header.",
      overview: "2-3 sentences: what it is and who it is for.",
      problem: "Why this project needed to exist and the problem it solves.",
      constraints: [
        "Real operational constraint 1 (e.g. offline, rate limits, latency)",
        "Real operational constraint 2",
      ],
      approach: {
        prose: "Technical explanation of architecture and data flow.",
      },
      decisions: [
        {
          decision: "Architectural Decision",
          why: "Why this path was chosen over alternatives.",
          tradeOff: "What was sacrificed or given up in exchange.",
        },
      ],
      challenges: [
        {
          challenge: "Specific difficult bug or edge case encountered.",
          solution: "How it was solved technically.",
        },
      ],
      outcome: [
        "Verified quantitative or qualitative outcome.",
      ],
      stack: {
        frontend: ["React", "TypeScript"],
        backend: ["FastAPI", "Python"],
        mlAi: ["PyTorch", "Hugging Face"],
        mobile: ["Kotlin", "Jetpack Compose"],
        infra: ["Docker", "Vercel"],
      },
      nextSteps: [
        "Concrete next step or evolution planned.",
      ],
    },
  },
```
