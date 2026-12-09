# SITE.md — Project Constitution

## 1. Core Identity

- **Project Name:** Abdullah Sultan | ML (`abdullahsultan.tech`)
- **Stitch Project ID:** `[Stitch Project ID]`
- **Mission:** Personal portfolio and proof-of-work monograph for Abdullah Sultan — a Riyadh-based student founder and ML builder showcasing shipped AI systems, open-source developer tools, Z Combinator leadership, academic record, and life — built to earn an in-person San Francisco ML internship for Summer 2027.
- **Target Audience:** ML engineering leads, startup founders, technical recruiters (especially San Francisco AI/ML teams for Summer 2027), investors, and fellow student builders.
- **Voice:** Direct, lowercase, high-signal, understated, factual. Zero corporate fluff, zero filler adjectives, zero fake metrics.

---

## 2. Visual Language

- **Vibe (Adjectives):**
  - **Primary:** Editorial Monograph (bold scale contrast, Swiss hairlines, asymmetric spreads)
  - **Secondary:** Tactile Liquid Glass (Apple Glisse optical surfaces with translucent rim refraction)
  - **Tertiary:** Monochrome Starlight & Obsidian (alternating `#efece4` light chapters and `#0a0a0c` dark chapters, with real product photography & Z Combinator `#5e0fea` purple carrying color)
- **Color Tokens (`src/styles.css`):**
  - Light chapter (`Starlight`): `--starlight: #efece4`, `--ink: #0f0f0e`, `--text: #1c1c1a`, `--text-2: #444340`
  - Dark chapter (`Obsidian`): `--obsidian: #0a0a0c`, `--obsidian-2: #121216`, `--starlight: #efece4`
  - Brand accents (strictly contextual): `--zc-purple: #5e0fea`, `--fschool-blue: #0a689f`, `--downforce-neon: #c6de41`
- **Typography (2 Families Only):**
  - Display / UI Sans: `Google Sans` (`--sans`, tight tracking `-0.02em` to `-0.048em`)
  - Editorial Serif: `Anthropic Serif Display` / `Anthropic Serif` (`--serif-display`, `--serif`)
  - Body scale: generous, legible sizing (`--text-heading: clamp(2.4rem, 4.6vw, 3.85rem)`, `--text-body: 1.1875rem`, `--text-sm: 1rem`) with `font-variant-numeric: tabular-nums` (never a 3rd monospace font).
  - All visible page copy is `lowercase`; metadata, JSON-LD, and `public/llms.txt` preserve standard casing.
- **Material System (Glisse Two-Tier Architecture):**
  - **Tier 1 (Live SVG Optical Refraction — hard cap `<= 6` elements per page):** Reserved exclusively for focal droplets & anchored controls (`LiquidCursor`, floating `TabBar` dock, hero `learn more about me` pill, Z Combinator callout, slide-to-book thumb).
  - **Tier 2 (`data-glisse-refraction="off"` — fast GPU `backdrop-filter` + painted `--lg-rim`):** Applied to all repeating cards, horizontal work track, Record cards, Life captions, and footer strips. Identical translucent sweet spot (`0.14–0.18` light / `0.075–0.10` dark, `1.25px–2px` blur, `1.85–1.9` saturation) at ~0.1ms/frame.

---

## 3. Architecture & File Structure

- **Stack:** Vite 8.1 + React 19 + TypeScript + Tailwind CSS v4 + Glisse (`glisse`) + GSAP (`ScrollTrigger`, `SplitText`) + Lenis (`gsap.ticker.lagSmoothing(0)`). Hosted on Vercel (`abdullahsultan.tech`).
- **Directory Layout:**
  - `index.html`, `resume.html`, `links.html`, `404.html` — static HTML entry points with SEO meta, JSON-LD, and accessible fallback markup.
  - `src/entries/` — page hydration entries (`home.tsx`, `resume.tsx`, `links.tsx`, `not-found.tsx`).
  - `src/pages/` — page shells (`HomeApp.tsx`, `ResumeApp.tsx`, `LinksApp.tsx`, `NotFoundApp.tsx`).
  - `src/sections/` — homepage chapters in order:
    1. `HeroSection.tsx` (`#top`, Starlight)
    2. `StorySection.tsx` (`#about`, Starlight — open manifesto + asymmetric editorial ledger)
    3. `WorkCinemaSection.tsx` (`#work`, Obsidian — native CSS `position: sticky` horizontal track)
    4. `LeadershipSection.tsx` (`#leadership`, Starlight — Z Combinator spread + secondary leadership)
    5. `RecordSection.tsx` (`#record`, Obsidian — unified 12 → 7/5 → 5/7 editorial bento)
    6. `LifeSection.tsx` (`#life`, Starlight — paired Places/Visits spread + Games bento + single-row horizontal Arcade reel)
    7. `FinaleSection.tsx` (`#contact`, Obsidian — spring-physics slide-to-book + links + colophon)
  - `src/components/` — shared primitives (`BgField.tsx`, `FloatingGlassDock.tsx`, `LiquidCursor.tsx`, `GlassSlideToBook.tsx`, `CalBookingModal.tsx`, `RiyadhClock.tsx`, `Icons.tsx`).
  - `src/data/portfolio.ts` — canonical copy and structured data (synced by hand with HTML fallbacks, JSON-LD, and `public/llms.txt`).
  - `public/` — static photography, project previews, arcade videos, self-hosted fonts, icons, `robots.txt`, and `llms.txt`.
- **Asset Flow:** Source assets live in `public/images/`, `public/videos/`, `public/fonts/`, and `public/icons/` (referenced via absolute `/...` URLs; future Stitch explorations stage in `.stitch/queue/` before validation and promotion into `public/`).
- **Navigation Strategy:**
  - Homepage: fixed bottom Liquid Glass `TabBar` (`FloatingGlassDock`) with live chapter tracking and dark/light CSS-variable adaptation (never mutating `data-theme` during scroll).
  - `/resume`: oversized Liquid Glass top bar (`home`, `abdullahsultan.tech · resume · 2026`, `links`, `download pdf`) over a black resume window with white text and a white-bg/black-text `download pdf` action.
  - `/links`: single smoked-black Liquid Glass card centered over Starlight waves, fitting portrait, title, caption, and all 7 links cleanly above a 900px desktop fold.

---

## 4. Live Sitemap

- [x] `/` (`index.html`) — Full portfolio homepage (Hero, Story, Work & Projects, Leadership, Record, Life, Contact)
- [x] `/resume` (`resume.html` rewrite) — Embedded Google Doc resume inside obsidian frame + direct PDF export
- [x] `/links` (`links.html` rewrite) — Consolidated public links card (`website`, `coffee chat`, `z combinator`, `linkedin`, `github`, `x`, `instagram`)
- [x] `/404` (`404.html`) — Styled `noindex` fallback page
- [x] `/work` → `/` (redirect)
- [x] `/life` → `/#life` (redirect)
- [x] `/resume.pdf`, `/resume.html` → `/resume` (redirects)
- [x] `/llms.txt`, `/robots.txt`, `/sitemap.xml` (generated on build)

---

## 5. The Roadmap (Backlog)

### High Priority
- [ ] Keep copy, JSON-LD, and `public/llms.txt` synced as new PyTorch / IB Extended Essay ML projects ship.
- [ ] Add dedicated ML research / PyTorch experiments showcase card or write-ups once IB Extended Essay benchmarks are public.

### Medium Priority
- [ ] Add keyboard left/right arrow focus support and subtle edge fade mask on the Life arcade horizontal reel.
- [ ] Optimize `public/videos/*.mp4` posters/bitrates for even faster mobile playback in the arcade reel.

### Low Priority
- [ ] Optional OG image refresh (`og-v6.jpg`) reflecting the updated `Abdullah Sultan | ML` title and Liquid Glass aesthetic.

---

## 6. Creative Freedom Guidelines (Zero AI-Slop & Performance Rules)

1. **No zero-leading numbers (`01`, `02`, `03`, `04`):** Never prefix cards, photos, or non-sequential items with `01`/`02`/`03`.
2. **No Cardocalypse or monotonous 3-column card walls:** Prefer open editorial typography, asymmetric splits, whitespace, and `1px` hairlines before wrapping copy in rounded boxes. Never double-border `<Glass>` surfaces with redundant Tailwind `border` classes.
3. **No decorative photo badges, eyebrow pills, or fake status dots:** Let photography and real dates/copy speak for themselves. Never attach `cursor-pointer` or hover lifts to non-clickable elements.
4. **No scroll-reveal fade fatigue:** Keep narrative sections and photo grids immediately readable on arrival; reserve motion for meaningful choreography (hero entrance, section heading mask, horizontal work track, tactile spring controls).
5. **Strict 60–120fps scroll discipline:** Never run infinite 60fps backdrop animations, `skewX`/3D tilt over multi-layer `backdrop-filter` tracks, mid-scroll `BgField` mounts, GSAP `pin: true` fixed toggles with Lenis, or `> 6` live SVG `--lg-filter` elements per page. Keep `gsap.ticker.lagSmoothing(0)`.
6. **Verify visually before shipping:** Inspect rendered desktop (`1440×900`) and mobile (`390×844`) views plus `/site-finish` before every merge to `main`.
