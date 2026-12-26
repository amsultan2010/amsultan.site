@AGENTS.md

# amsultan.site

Abdullah Sultan's portfolio, live at https://abdullahsultan.tech. Vite 8 + React 19 + TypeScript + Tailwind CSS v4 + GSAP 3.13 + Glisse Liquid Glass + Lenis, hosted on Vercel. Node 24 (`.nvmrc`). The repo is public, MIT licensed.

## Commands

- `npm run dev` starts Vite (port 4321).
- `npm run build` writes `dist/`, `npm run preview` serves it. `npm run check` is the same build.

## Code map

- `src/pages/HomeApp.tsx`, `LinksApp.tsx`, `ResumeApp.tsx`, `NotFoundApp.tsx` — entry apps mounted by `index.html`, `links.html`, `resume.html`, `404.html`.
- `src/sections/` — `HeroSection`, `StorySection`, `WorkCinemaSection`, `LeadershipSection`, `RecordSection`, `LifeSection`, `FinaleSection`.
- `src/components/` — `BgField` (single-canvas 3-speed 3D outline parallax), `FloatingGlassDock`, `LiquidCursor`, `InteractiveDesk3D`, `GlassSlideToBook`, `Tilt3DCard`, `CalBookingModal`, `RiyadhClock`.
- `src/lib/` — `motion.ts` (GSAP plugins + `scrollState`), `smoothScroll.ts` (continuous Lenis rAF synced to `scrollState`), `springs.ts` (sub-stepped spring integrator), `kinetic.ts`.
- `src/data/portfolio.ts` — single source of truth for copy, work, leadership, SAT/AP/honours, places, desk objects, and games.
- `src/styles.css` & `src/fonts.css` — Starlight (`#efece4`) / Obsidian (`#0a0a0c`) / Z Combinator Violet (`#5e0fea`) tokens, strict 2-family typography (`Google Sans` + `Anthropic Serif`), strict 3-size body scale (`15px`, `18px`, `22px`).
- `vite.config.ts` & `vercel.json` — multi-page entries, `/work` and `/life` redirects, `/resume` and `/links` rewrites, generated `sitemap.xml`.

## Conventions

- All page text is lowercase, brand names included. `body` sets `text-transform: lowercase`; `button` sets it too. Meta tags, JSON-LD and `llms.txt` keep case.
- Tokens live in `:root` in `src/styles.css`. Two families only: `Google Sans` and `Anthropic Serif`.
- A link to another page is a real `<a href>`. `/work` redirects to `/`.
- Run `/site-finish` (`.cursor/skills/site-finish`) before shipping.

## Scroll performance & VRAM invariants (NEVER regress)

- **Single-canvas `BgField`**: Pre-render `128×128` 3D outline sprite canvases once and blit onto **one** 2D `<canvas>` (`dpr <= 1.25`, `desynchronized: true`, `width = height = 0` offscreen) over stationary SVG waves. Never stack full-viewport+ `will-change` tiled divs or animate 10+ DOM background nodes on scroll.
- **Zero `<html>` mutations during scroll**: Never toggle classes or `data-theme` on `document.documentElement` during scroll (Glisse's global `MutationObserver` invalidates all glass surfaces). Use `scrollState.isScrolling`.
- **Glisse refraction budget**: Keep live SVG `feDisplacementMap` (`data-glisse-refraction="on"`) strictly to compact isolated jewels (`<= 2–3` total: Hero CTA, Slide-to-Book droplet) — never on fixed overlays (`FloatingGlassDock`, `LiquidCursor`), wide banners (`> 20,000 px²`), or inside 3D-rotated scrubbed containers. Debounce fixed dock chapter changes (`~110ms`) during fast scroll and hide `LiquidCursor` while scrolling.
- **Zero blanket `preserve-3d` & isolated scroll state**: Never put `transform-style: preserve-3d` on full sections or wide horizontal tracks. Isolate scroll-driven `useState` in `React.memo` leaf bands, never transition `box-shadow`/`width`/`flex-grow` on scroll, and unload offscreen `<video>` decoders (`removeAttribute("src"); load()`).
- **Continuous Lenis + sub-stepped springs**: Drive Lenis (`autoRaf: false`, `lerp: 0.1`, `wheelMultiplier: 1`, `smoothWheel: true`, `syncTouch: false`) continuously on `requestAnimationFrame` while visible (never auto-sleep on idle; reset `lenis.time = 0` on `visibilitychange`). Keep `stepSpring` sub-stepped (`h <= 4ms`) with critically damped (`zeta = 1.0`) cursor springs.

## Deploy

Vercel project `abdullahsultan`, connected to GitHub `amsultan2010/amsultan.site`. A push to `main`
deploys production. Any other pushed branch gets a preview, which is `noindex` and behind Vercel
login. `abdullahsultan.tech` is the canonical host. `www.abdullahsultan.tech`, `amsultan.site`, and `www.amsultan.site` redirect there. There are no env vars.

## Gotchas

- Facts are repeated by hand. A changed number means the body copy, the meta and social descriptions, the JSON-LD, and `public/llms.txt`.
- Each HTML file adds the `js` class in a head script, before the stylesheet, so the entrance can hide content before first paint. There is no theme script.
- `/resume` and `/links` are rewrites to `resume.html` and `links.html` in `vercel.json` and in `vite.config.js`. `/life` redirects to `/#life`. A new page needs both, plus a route in the sitemap list in `vite.config.js`.
- The resume is a Google Doc, embedded by `resume.html` and linked there as a PDF export. Edit the doc, not the repo. `/resume.pdf` and `/resume.html` redirect to `/resume`. The doc must stay viewable by anyone with the link.
- Images are absolute `/images/...` strings, so Vite never checks them.
- Stale, safe to ignore: `.env.example` and the Vercel dashboard's Astro preset (`vercel.json` overrides it).

## Agent skills

### Issue tracker

GitHub Issues on `amsultan2010/amsultan.site`, through the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five defaults, each label named after its role: `needs-triage`, `needs-info`, `ready-for-agent`,
`ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` (the page and section names) and `docs/adr/` at the repo root.
See `docs/agents/domain.md`.
