# Portfolio — Build Brief (for Claude Code)

Convert `portfolio-prototype.html` into a production Next.js site. The prototype is the source of truth for look, feel, and motion. Do **not** redesign — reproduce and extend the established system.

## Design system (locked)
- **Theme:** light, monochrome. Ink `#0a0a0a`, paper `#fafafa`, muted `#6a6a6a`, hairline `#e2e2e2`.
- **Display font:** Satoshi (headings, hero). **Body:** Inter. **Mono/utility:** for captions, stats labels, tags.
- **Signature 1:** hero mouse-reactive particle field — dense grid, particles scatter from cursor and spring back home. Upgrade the prototype's 2D canvas to React Three Fiber (GPU, thousands of points, depth).
- **Signature 2:** the name in a solid black highlight block (`Atharva` inverted).
- **Motion:** scroll-reveal (translateY + fade), project mockup frames tilt then straighten on hover, nav uses `mix-blend-mode:difference`. Respect `prefers-reduced-motion`.

## Stack
- Next.js 14 (App Router) + TypeScript + Tailwind
- React Three Fiber + drei (hero particles)
- Lenis (smooth scroll)
- GSAP + ScrollTrigger + SplitText (headline reveals, pinned sections)
- Framer Motion (component transitions)

## Sections (in order)
1. **Hero** — R3F particle field, highlighted name, eyebrow, scroll cue. (Prototype done.)
2. **Selected work** — 6 featured, numbered `01`–`06`, alternating left/right layout, each with a reserved mockup slot (browser frame for web, phone frame for Android):
   1. Director-AI — Vision AI, web (prototype done)
   2. PrepMind AI — GenAI exam-prep web app (Claude API)
   3. Smart Kisan Mitra — FYP, IoT + Jetpack Compose Android
   4. SparePartsManager — freelance Android, Kotlin/Compose, offline-first
   5. OpenWA — open-source product
   6. AI Website Sales Agent — GenAI + systems, phased agent build
3. **About + skills** — AI/ML + Android split, horizontal skills marquee.
4. **Small grid** — AgroConnect, Auto-Garage, KNN Manim video.
5. **Contact** — magnetic CTA, socials (GitHub github.com/Atharva019, LinkedIn linkedin.com/in/atharva-kadam-3572a2225).
6. **Blog stub** — optional, SEO.

## Mockup slots
Each project reserves a media slot. Placeholder now; real 10s looped muted webm/mp4 recordings drop in later (monochrome frame, no neon). Director-AI slot has faint animated detection-box overlay as interim hint — keep until the real recording exists.

## Quality floor
Responsive to mobile (particle field gets a lighter fallback — fewer points, or static), visible keyboard focus, Lighthouse pass, OG image, deploy to Vercel.

## Deploy / services (all free tier)
Vercel (host), Google Fonts / Fontshare for Satoshi, Formspree or Resend for contact, optional Vercel Analytics. Only paid item: custom domain (~₹800–1200/yr), optional.
