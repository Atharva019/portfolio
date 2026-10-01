# Portfolio Completion Plan: Case Study Pages

**For:** Antigravity (coding agent)
**Site:** https://portfolio-ten-beta-gdkqwlqq1e.vercel.app/ (deployed on Vercel)
**Owner:** Atharva, AI/ML, GenAI and Android engineer, job-hunting

---

## 0. Ground rules (read first)

1. **Inspect the repo before changing anything.** Identify the framework, router, styling approach, and how the homepage project cards are defined. Match existing conventions. Do not introduce a new framework or a heavy UI library.
2. **Never fabricate.** No invented metrics, users, latencies, download counts, client names, or tech. If a fact is not in the repo, README, or the Content Brief below, render a clearly marked placeholder (`TODO: add real number`) and list it in the final report. Every claim on this portfolio must be true.
3. **Keep the existing design language:** monochrome, editorial, the cursor-reactive field background, numbered sections ("01 / Project"), mono-style tags. New pages should feel like the homepage, not a template.
4. **Work in phases.** Finish and verify each phase (build passes, pages render in the browser, no console errors) before starting the next. Produce a short plan artifact first and wait for my approval before Phase 2.
5. **The project list will change.** PrepMind AI is being removed and new projects will be added soon. Nothing may hard-code the number of projects (see Phase 1).

## 1. Current state (audited from the live site)

The homepage has: hero, "Selected work 01–05", About (with a skills marquee), "Smaller builds", Contact.

Problems to fix:

| # | Issue | Where |
|---|-------|-------|
| 1 | All **"View case study →"** links point to `#` (dead) | Every project card |
| 2 | **Media placeholder** is visible: "Mockup slot reserved / Live demo recording drops in here" | Director-AI |
| 3 | Video paths render as **raw text links** instead of players | `/videos/ai-sales-agent-promo.mp4`, `/videos/smart-kisan-mitra.mp4`, `/videos/spare-parts-promo.mp4` |
| 4 | "Smaller builds" (AgroConnect, Auto-Garage, KNN in Manim) have **no links** | About section |
| 5 | `og:url` is `https://atharva.dev`, no `og:image`, no favicon or sitemap check | Head/meta |
| 6 | No resume/CV download | Header or Contact |
| 7 | Section heading and card numbers ("01 — 05", "01 / Director-AI") are hard-coded | Work section |

**Projects to build case studies for now (4):** Director-AI, AI Website Sales Agent, Smart Kisan Mitra, SparePartsManager.

**PrepMind AI: remove it.** Do not build a case study for it. Delete its card, data, media references and any links to it. Then search the whole repo for "PrepMind" and any leftovers (meta text, About copy, sitemap, alt text) and remove or report them.

**After removing it, check the skills marquee in About** (currently lists Claude API, Next.js and others). Flag any skill that no remaining project demonstrates, and ask me before deleting any, since new projects may cover them.

## 2. Target architecture

- One dynamic route per project: `/work/[slug]` (or the framework's equivalent). Slugs for now: `director-ai`, `ai-website-sales-agent`, `smart-kisan-mitra`, `spare-parts-manager`.
- **Single typed data source** (e.g. `content/projects.ts` or MDX files) holding each project's homepage card *and* case-study content. The homepage cards and case-study pages must read from the same source so they cannot drift.
- **Adding a project must be a data-only change:** one new entry (plus media files) and nothing else. Routes, homepage cards, numbering ("01 / 04", "Selected work 01–04"), prev/next navigation, sitemap and OG images must all derive from the data array automatically.
- Add a short `ADDING_A_PROJECT.md` in the repo explaining the fields, the media file naming convention and the checklist for adding a project. Include a blank template entry.
- One reusable `CaseStudyLayout` component with the sections below. Sections that have no content for a project are **omitted**, not padded.
- Statically generated, no runtime data fetching.
- Support a `status` field (`draft` | `published`) so a new project can be added without appearing on the site until it is ready.

### Case study section template

1. **Header:** number ("02 / 04", computed), title, one-line subtitle, role, timeframe, status, stack tags, links (Live, GitHub, Video)
2. **Hero media:** demo video or screenshot (see Phase 2)
3. **Overview:** 2–3 sentences: what it is and who it is for
4. **The problem:** why it needed to exist
5. **Constraints:** the real limits (offline, patchy connectivity, hardware, budget, latency, single developer)
6. **Approach and architecture:** a diagram (inline SVG or Mermaid, monochrome) plus short prose
7. **Key decisions and trade-offs:** 3–4 items, each "Decision, Why, What I gave up"
8. **What was hard:** one or two real problems and how they were solved
9. **Outcome:** only verified results; otherwise honest qualitative ones
10. **Stack:** grouped (Frontend, Backend, ML/AI, Infra)
11. **What I'd do next**
12. **Footer nav:** Previous / Next project, Back to work

## 3. Phases

### Phase 1: Foundation and audit (no visual changes except removing PrepMind)
- Audit the repo, list framework, router, styling, where project data lives, and how videos and assets are served.
- Create the typed `projects` data source and migrate the four remaining homepage cards into it. Remove PrepMind AI everywhere.
- Make all counts and numbering derive from the data array.
- Build `/work/[slug]` routing with a stub page per project that renders header + overview only.
- Write `ADDING_A_PROJECT.md`.
- **Verify:** homepage matches the current design minus PrepMind; each stub route loads; unknown slug returns a proper 404; temporarily adding a dummy entry shows it everywhere with correct numbering (then delete the dummy).

### Phase 2: Layout, media and navigation
- Build `CaseStudyLayout` with all sections from the template, matching the site's look.
- Replace the raw video links with real `<video>` players: `muted loop playsInline`, `preload="metadata"`, poster frame, lazy-loaded, respecting `prefers-reduced-motion` (no autoplay when set).
- Handle missing media gracefully: if a demo file does not exist, show a designed, honest empty state (not the current "Mockup slot reserved" text).
- Wire homepage "View case study →" links to `/work/[slug]`.
- Add Previous/Next project navigation, smooth transitions between pages, and keyboard-accessible focus states.
- **Verify in browser:** mobile (375px), tablet, desktop; videos play; links work; no layout shift.

### Phase 3: Content
- Fill each of the four case studies from the Content Brief in section 4. Pull facts from each project's README or repo where available, and cite in the final report which file each claim came from.
- Build one monochrome architecture diagram per project.
- Anything unverified becomes a `TODO` placeholder and is listed in the final report.

### Phase 4: Secondary pages and links
- Give the three "Smaller builds" (AgroConnect, Auto-Garage, KNN in Manim) links: to GitHub or video where these exist, or a lightweight expandable card, not full case studies.
- Add a `/resume` link (PDF served from `/public`) in the header and Contact section. I will supply the PDF.
- Add a proper 404 page in the site's style.

### Phase 5: Polish, SEO and performance
- Per-page `<title>`, meta description, canonical URL, Open Graph and Twitter tags. Fix `og:url` to the real deployed domain (ask me if unsure). Generate an `og:image` per project, automatically for new entries.
- Add `sitemap.xml` (generated from the data array), `robots.txt`, favicon.
- Accessibility pass: heading order, alt text, contrast, focus order, `prefers-reduced-motion` for the field background.
- Performance pass: compress videos (target under ~3 MB per loop, webm + mp4), lazy-load below the fold, run Lighthouse and report scores.
- Ensure the cursor-field background does not run on case study pages if it hurts scroll performance on mobile.

## 4. Content Brief (source of truth; fill or verify with the owner)

Facts known from the live site and the owner. Everything marked `??` must come from the repo or from me, never guessed.

### 01 Director-AI
- Known: browser-based real-time computer vision: detect, track, overlay on live video. No install.
- Need: `??` model(s) used, how inference runs (client-side vs server), FPS/latency measured, tracking method, repo/demo links.

### 02 AI Website Sales Agent
- Known: autonomous agent on a website that qualifies, answers, guides visitors. Built in phases: retrieval and grounding, then tool use, then guardrails and hand-off.
- Need: `??` LLM and vector store used, what "tool use" actually does, how hand-off works, any evaluation, deployment status. Promo video exists at `/videos/ai-sales-agent-promo.mp4`.

### 03 Smart Kisan Mitra (final-year project)
- Known: IoT sensors + Jetpack Compose Android app; Kotlin; Firebase; plain-language guidance for farmers.
- Need: `??` which sensors, microcontroller, how data reaches Firebase, what the ML component does, how it was tested, farmer-facing language choices. Promo video at `/videos/smart-kisan-mitra.mp4`.

### 04 SparePartsManager (freelance)
- Known: shipped freelance Android app, Kotlin + Compose + Room, offline-first sync, spare-parts inventory.
- Need: `??` sync strategy and conflict handling, data volume, what the client's workflow looked like. **Ask before naming the client**; default to anonymous. Promo video at `/videos/spare-parts-promo.mp4`.

### New projects (coming soon)
Not yet available. Do not create placeholder case studies for them. When I add one, it should only need a new entry following `ADDING_A_PROJECT.md`, with these fields supplied by me: title, subtitle, role, timeframe, status, stack, links, media, and the case-study sections above.

## 5. Definition of done

- [ ] PrepMind AI fully removed, with no references left in code, copy, meta or sitemap
- [ ] All four "View case study →" links work; no `#` links remain
- [ ] No "reserved slot" placeholder text anywhere
- [ ] Videos play as real players with posters; graceful fallback if missing
- [ ] Homepage cards and case study pages read from one data source; no hard-coded project counts
- [ ] Adding a dummy project as a data-only change works end to end (then removed)
- [ ] Every claim is verified or explicitly marked TODO
- [ ] Skills marquee reviewed and flagged items reported
- [ ] Responsive at 375 / 768 / 1280 px, verified in the browser
- [ ] Lighthouse: Performance, Accessibility, SEO all 90+
- [ ] Build passes with no console errors or warnings; deployed preview URL provided

## 6. Final report format

When done, reply with: pages created, files changed, screenshots of each new page at mobile and desktop, Lighthouse scores, skills-marquee flags, and a **TODO list of every placeholder that still needs real content from me**, each with the file and line.
