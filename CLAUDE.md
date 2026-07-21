# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev     # dev server at localhost:3000
npm run build   # production build — also runs type-check + lint (the CI gate)
npm run lint    # next lint only
```

No test runner is configured yet.

**Don't run `npm run build` while a dev server is up** — both share one `.next/` dir and the concurrent write corrupts the dev server's cache (blank page + webpack `vendor-chunks` ENOENT warnings). Recover with `rm -rf .next` and restart dev.

## What this is

A production Next.js port of a single-file design prototype. Two files are the **source of truth** and must be respected, not redesigned:

- `portfolio-prototype.html` — the reference for exact look, feel, and motion. Its CSS was ported verbatim into `app/globals.css`; its 2D canvas particle loop was ported into `components/ParticleField.tsx`.
- `BUILD-BRIEF.md` — locked design system, section order (Hero → Selected Work → About → Grid → Contact → Blog), and the per-project content spec.

When extending, reproduce the established system rather than inventing new patterns. The design is **light monochrome only** — ink `#0a0a0a`, paper `#fafafa`, muted `#6a6a6a`, hairline `#e2e2e2` (mirrored as Tailwind colors and CSS vars). Display font Satoshi, body Inter.

## Architecture

Server component `app/page.tsx` composes client "islands": `Hero` → `SelectedWork` → `About` → `WorkGrid` → `Contact` → footer, all inside `SmoothScroll`, with `Reveal` mounted once at the top. Section content (`SelectedWork`, `About`, `WorkGrid`) is static server-rendered — only the scroll/motion/interaction pieces are client components. The interactive/motion layer is deliberately isolated in `"use client"` components so most of the tree stays static:

- **`Reveal.tsx`** ports the prototype's IntersectionObserver scroll-reveal: adds `.in` to every `.reveal` as it enters view. Works alongside Lenis (IO reads real scroll), no GSAP wiring. Under reduced motion it just marks everything visible.
- **`Contact.tsx`** owns the magnetic CTA (pointer-follow transform on the button); skipped under reduced motion.

- **`SmoothScroll.tsx`** wraps the page and is the single owner of scroll: it drives `lenis.raf` from GSAP's ticker and forwards `lenis.on('scroll')` → `ScrollTrigger.update`. Because of this, native `scroll-behavior` is set to `auto` in globals.css — do not re-enable smooth CSS scroll, it fights Lenis. The whole thing is skipped under `prefers-reduced-motion`.
- **`Hero.tsx`** dynamically imports `ParticleField` with `ssr: false` (WebGL is client-only) and runs the SplitText headline reveal inside a `gsap.context()` scoped to the header.
- **`ParticleField.tsx`** is the hero's GPU particle field.

### ParticleField specifics

The physics is a faithful port of the prototype's cursor-repulsion + spring-home loop, scaled from pixels to world units by `gap`. Tunable constants (`REPEL_RADIUS`, `REPEL_FORCE`, `SPRING`, `DAMP`, `SPEED_NORM`) are a labelled block at the top of the file — this is the knob for changing the field's feel.

Non-obvious points to preserve:
- The grid is built imperatively as `THREE.Points` (custom shader, speed → size/alpha) + `THREE.LineSegments`. Lines connect only right/down grid neighbours (O(n)), which is equivalent to the prototype's distance threshold since it only ever linked adjacent cells.
- **The Canvas must be wrapped in an own positioned `<div className="hero-canvas">`.** R3F stamps `position:relative` inline on its container, which beats the stylesheet — styling R3F's container via `className` fails and the canvas falls into flex flow beside the hero text.
- Fallbacks: `dense` (70 vs 34 columns) branches on viewport width for mobile; `frozen` (from `prefers-reduced-motion`) renders a static grid with no `useFrame` updates.
- **No-WebGL is a first-class path.** A `webglSupported()` probe returns `null` before mounting the Canvas when there's no GPU context, and a `WebGLBoundary` class swallows any R3F throw. Without this, a context-creation failure unmounts the whole page (blank portfolio). The field is decorative — losing it must never take the site down.
- Camera is **orthographic at zoom 1**, so world units are CSS pixels and the prototype's constants apply 1:1. It's a flat 2D grid — a perspective camera with per-particle z warped the layout.

## Conventions

- Fonts are split by source: Inter via `next/font/google` (exposed as `--font-inter`), Satoshi via a Fontshare `<link>` in `app/layout.tsx` (it's not on Google Fonts).
- SplitText is imported from `gsap/SplitText` and requires **gsap ≥ 3.13** (the release that made it free). Don't downgrade gsap.
- Layout/design CSS lives in `app/globals.css` (ported from the prototype); Tailwind is used for incidental utility only. Prefer editing the ported CSS over re-translating rules into utilities.
- Every motion feature must have a `prefers-reduced-motion` path.
