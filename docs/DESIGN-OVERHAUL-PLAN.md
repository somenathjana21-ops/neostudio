# Design Overhaul Plan — Public Site (Editorial Archivist)

Status: **COMPLETE — Phases 0–7 complete (verified 2026-12-18).** Produced 2026-12-18 from a live-site audit
plus two Gemini rounds (Hydrogen, Thinking = High; conversation:
https://gemini.google.com/app/c0b5e887105bd3f6 — videos uploaded with user approval).
Gemini's text is external, unverified input; items marked "verified" were checked
against this repo / the running site by the implementing agent.

## 0. Why this exists — spec conflict to resolve at Phase 1 start

Current mandated design (`docs/01-ART-DIRECTION.md`, `docs/02-DESIGN-TOKENS.md`,
`.agents/rules/20-design-law.md`, hard rule 2 in `00-core.md`) is neo-brutalist/Y2K:
acid palette, Archivo Black, 3px borders, hard shadows, poster hero, barcodes,
marquees. The references point the opposite way (see §1). The user approved a
**public-site-first overhaul** on 2026-12-18. Before Phase 1 code, amend
`01-ART-DIRECTION.md`, `02-DESIGN-TOKENS.md` and `20-design-law.md` to scope the
brutalist system to `/panel` (+ `/login`, `/styleguide`) and the editorial system
below to the public route group `(public)`. Do not silently deviate (00-core).

## 1. Current-site audit (verified live, localhost:3000, 0 console errors)

- System is internally consistent, not broken: tokens in `src/app/globals.css`
  (ink/paper/acid/electric/flare/bubble/aqua/violet/lemon), Archivo Black +
  Space Grotesk + JetBrains Mono in `src/app/layout.tsx`, 3px borders, hard shadows,
  shadow-travel hover, clip-path reveals, `SurfaceKey` legal pairings in
  `src/lib/shared/palette.ts`.
- Home (`src/app/(public)/page.tsx`): poster hero (NEO / acid STUDIO / outlined
  COLLECTIVE), sticker, FloatingShapes star, barcode, marquee, manifesto with
  acid highlights, asymmetric featured cards, testimonial "dossiers", ink team
  strip, flare CTA. `/work`, `/team`, `/contact` reuse poster-header + barcode.
- Content is real Supabase data: **exactly 5 published projects** (all featured);
  cover aspects mixed — 1:1, 4:3 ×3, 2:3 portrait — some covers only 450px wide.
  `project_media` stores width/height/kind/caption/alt_text; `projects.cover_url`
  has no dimensions. Project fields: title, subtitle, summary, body_md, category,
  tags[], cover_url, accent, client_name, year, role, external_url, is_featured,
  sort_order. No medium/size/place fields exist.
- Team: display_name, headline, bio, skills[], avatar_url, socials{}. No
  project↔member relation.
- Hero copy is plain strings (`home.hero` = line1/line2/line3/sticker/metaLabel in
  `src/lib/shared/content.ts`), editable via `/panel` zod-validated forms.

## 2. References (user-supplied MP4s, analysed frame-by-frame in Gemini round 1)

1. **halvo (0:26 vertical)** — warm paper, elegant serif hero ("I build websites
   *people remember.*"), curved 3-D ribbon of project cards scaling over the type
   on scroll, "pile of ideas" twin perspective decks that pop a category's card
   flat to centre, dark orbit/KPI band, cobalt "Selected work, 2024–2026" grid
   (cards open a lightbox), "NEVER STATIC" is a grid card (not a poster), ends
   "Let's build yours." Floating pill nav flips dark after hero.
2. **NULL SIGNAL (0:18 landscape)** — full-viewport scroll-driven 3-D **curving
   wireframe spline corridor**, black↔white via clicked sun toggle (not scroll),
   artworks on walls/floor/ceiling, giant bottom-left title + `02 / 14`, right-edge
   tick rail, corner HUD only, hover "• OPEN <NAME>" pill, click morphs artwork
   into a split detail overlay (image left, spec table right). Reference has
   legibility bugs (title over spiral artwork; ghost HUD behind overlay) — do not inherit.

Essential to copy *in spirit*: editorial serif+sans rhythm on quiet paper/obsidian,
work imagery carrying all colour saturation, floating pill chrome, perspective card
deck/stream as the signature motion, monochrome architectural frame with corner HUD,
split detail overlay with hairline spec table. Gimmicks to cut: horizontal motion-blur
smear, spinning orbital wheel, phone-mockup filmstrip, upside-down ceiling cards,
tunnel-only access to work.

## 3. Locked decisions (user-approved 2026-12-18, Gemini defaults accepted)

| # | Decision | Locked choice | Rejected |
|---|---|---|---|
| 1 | Scope | Public routes only (`/`, `/work`, `/work/[slug]`, `/team`, `/contact`); `/panel` + `/login` + `/styleguide` unchanged in Phase 1 | Whole-site replace |
| 2 | Reference blend | halvo hero/deck + NULL SIGNAL corridor/HUD/overlay logic, NEOSTUDIO palette | Single-reference clone |
| 3 | Stack | **CSS 3-D + framer-motion only. No Three.js/WebGL, no new animation library** (needs the `00-core` approval this records) | WebGL tunnel |
| 4 | /work geometry | **Portal-Frame Z-Depth Corridor**: receding 1px rectangular frames on Z + flat alternating plates, ±3% perspective-origin drift. A curved spline/m-textured walls are not credible in CSS (moiré, no anisotropic filtering, Safari `preserve-3d` flattening) | 4-wall gradient box |
| 5 | Hero intensity | Restrained ~200vh sticky stage; cards arc across/behind H1, grow to `min(65vw, 560px)` while 450px covers exist (560px cap = no >~1.3× upscaling), headline stays partly readable, no blur smear | Full halvo ~300vh takeover |
| 6 | Typography | Instrument Serif (400 + italic) + Space Grotesk + JetBrains Mono, public only | Inter/Geist swap; keeping Archivo public |
| 7 | Colour | Evolved heritage: paper `#F4F2EC`, obsidian `#0E0E0D`, cobalt `#172B9E` band, acid `#C9F227` **only** as dark-surface micro-sparks (dot/focus/active). Full pairing table in Gemini round 2 / §5 below | Pure monochrome (loses identity); keeping full acid rotation |
| 8 | /work default | Desktop ≥768px & ≥5 projects → obsidian corridor (current count = 5, so condition is met); mobile / reduced-motion / <5 → paper Index Grid. Instant polarity toggle (sun), persisted in cookie `neostudio_work_polarity`, server-read = no FOUC; **no** slow cross-fade (mid-grey AA failure) | Grid-first for all |
| 9 | Detail view | **Client `ProjectOverlay`** over real `<a href="/work/[slug]">` links: intercept plain left-click, `pushState`/popstate Back-close, Esc/focus-trap/return-focus; Cmd/Ctrl/middle-click + hard refresh always hit the full SSR case-study page. Gemini **withdrew** its `@modal/(.)work/[slug]` idea (fragile "View full page" loop, history spam) — do not build it | Intercepting route |
| 10 | Token isolation | Namespaced `ed-*` tokens appended to `globals.css` `@theme` (never `@theme inline`, never redefining brutalist tokens — Tailwind v4 cannot nest `@theme` in a selector; Gemini withdrew its `[data-theme]` idea). Fonts: see adaptation note in §6 | Nested `[data-theme]` |
| 11 | Mixed ratios | Matted plates: slot `aspect-[4/3]` (or square), `object-contain` when aspect unknown/portrait; inherit `project_media.width/height` when `cover_url` matches a media row; typographic fallback plate when cover missing. Zero CLS | Blind `object-cover` crops |
| 12 | Home deck at 5 projects | Single-stack perspective deck + flat pop-out showcase; auto-upgrade to twin wing-stacks at ≥8 published | Twin stacks now (sparse at 5) |
| 13 | Hero copy model | Additive optional `editorialHeadline` / `editorialSubcopy` on `home.hero` zod schema + safe `*word*` italic parser (React nodes, no `dangerouslySetInnerHTML`); existing line1/line2/3 kept untouched so `/panel` never breaks; code fallback headline until panel fields are set. **Open micro-call (non-blocking, decide by Phase 5):** expose the 2 fields in `/panel` hero form in Phase 1, or defer to panel overhaul | Raw HTML from panel; repurposing NEO/STUDIO lines |
| 14 | Overlay spec rows | Eyebrow `02 / 05 · YEAR`; rows CLIENT (`client_name`), DISCIPLINE (`category` + tags), ROLE (`role`); optional `Live ↗` (`external_url`, https-only). Hide blank rows | Invented MEDIUM/SIZE/PLACE |

## 4. Page specs (summary — full tables in Gemini round 2)

- **Header/Footer (public shell):** floating 64px zone, wordmark left, centre
  scroll-spy pill (Work/Team/Contact) adapting light↔dark, `Start a project ↗`
  pill right; mobile = Menu pill → full-screen obsidian serif overlay. Footer:
  cobalt/obsidian band, serif invitation, 3-field inline inquiry (same server
  action as `/contact`), 3 mono columns. No barcode/sticker/marquee/cursor-blob.
- **Home:** paper serif hero (~200vh sticky desktop; mobile = static stack +
  horizontal scroll-snap card strip; reduced-motion = calm aligned row) →
  manifesto/perspective deck (left statement + category pills w/ counts, right
  single-stack pop-out) → capabilities band (concave strip + obsidian KPI ledger,
  tabular-nums, acid availability dot — no spinning wheel) → cobalt Selected Work
  (dynamic year-range label from data, max 8, 0px sharp grid → overlay) → hairline
  Quote Ledger → Team Teaser row → footer CTA.
- **/work:** corridor (above) ⇄ Index toggle. Index = paper, `?category=&tag=`
  URL filters preserved (+ `view`/`layout` params), Editorial Grid (3-col matted
  4:3) and Archival Ledger (rows: index·title·client·category·year + hover plate).
  Mobile/reduced-motion/<5 always Index Grid. 0 projects = editorial empty state
  → `/contact`, never an empty tunnel.
- **/work/[slug]:** full SSR monograph (canonical, metadata/OG): breadcrumb,
  serif H1 + subtitle, hairline spec strip (CLIENT/YEAR/CATEGORY·TAGS/ROLE/LIVE),
  full-bleed hero media, `body_md` prose (≤62ch) + alternating `project_media`
  plates using stored dimensions, monumental Next-project footer.
- **/team:** serif opening, 2–3 col `aspect-[4/5]` portraits with unified
  muted/B&W grading, monogram fallback tile (no avatar), skills mono list,
  socials; 3-row Process Ledger; CTA. No invented linked-projects.
- **/contact:** split 45/55 editorial layout; left headline/copy-email/timezone/
  availability; right borderless underline form (name/email/company/type pills/
  budget pills/message), AA flare inline errors, existing honeypot+timing/Zod
  server flow unchanged.

## 5. Design system (public only)

- Colours (all AA-verified pairings behind an `EditorialSurfaceKey` type in a new
  `src/lib/editorial/tokens.ts`, mirroring `palette.ts` discipline): paper
  `#F4F2EC`/ink `#111110` 16.9:1; stone `#EAE6DD`; obsidian `#0E0E0D`/paper 17.2:1;
  charcoal `#181816`; ink-muted `#59564E` (6.6:1 on paper); paper-muted `#A4A097`
  (7.4:1 on obsidian); cobalt `#172B9E`/paper 10.0:1 (both ways); cobalt-muted
  `#CFD5F8` on cobalt only; acid dark-only (banned on paper, 1.16:1); flare
  `#C83412` on light (4.8:1), `#FF6A42` on dark. Interactive input borders ≥3:1
  (1.4.11): `#848076` light / `#76736A` dark. Decorative hairlines 12–14% alpha.
- Type: hero `clamp(3.25rem,8.2vw,7.75rem)` serif lh .94; /work HUD title
  `clamp(2.25rem,5.2vw,5rem)` Space Grotesk; H2 `clamp(2rem,4.2vw,3.75rem)`;
  body 1–1.0625rem/1.6 ≤62ch; mono meta .6875–.75rem uppercase +.08em tabular-nums.
  Italic serif reserved for 1–2 focal words per headline.
- Structure: 1px hairlines (retire 3–5px public borders); flat elevation, one
  ambient shadow `0 24px 60px -18px rgb(14 14 13/.24)` only on floating plates/
  overlay; radii 0px gallery / 6–8px floating UI cards / 9999px pills only;
  spacing 4px grid, section padding `clamp(5rem,11vw,10rem)`, gutter
  `clamp(1.25rem,4vw,3.5rem)`, content max 1440px (streams/corridor bleed).
- Focus: 2px solid + 2px offset — cobalt on light, acid on dark; never clipped
  by `overflow:hidden`. Every interactive ≥44×44px.
- Motion: compositor-only (`transform`/`opacity` via MotionValues; ≤N discrete
  index state updates per corridor pass, never state-per-scroll-frame); remove
  cursor blob (replace with pointer-fine "• OPEN <TITLE>" pill on /work);
  instant polarity cuts; `prefers-reduced-motion` = un-pinned static editorial
  layouts (never frozen tilted cards); all animated subtrees SSR-visible
  (no `opacity:0` gates), real `<a>` cards in DOM order, Tab into corridor
  scrolls the plate into view, `aria-live="polite"` debounced announcer,
  decorative frames `aria-hidden`.

## 6. Phased build plan (adapted to actual repo paths)

Actual structure today: `src/app/(public)/…` (existing route group + layout with
Header/Footer/CursorBlob/PageTransition), `src/app/(panel)/panel/…`,
`src/app/login`, root `src/app/layout.tsx` loads all 3 fonts, schemas in
`src/lib/shared/content.ts`, actions in `src/lib/server/actions/`. Gemini's
generic `app/(site)/…`, `lib/editorial/…` paths map onto these — **keep
`(public)`** (no rename churn):
`src/components/editorial/*`, `src/lib/editorial/*` (tokens/format/projects),
`src/app/(public)/layout.tsx`, `src/lib/shared/content.ts`.

- **Phase 0 — Spikes + audit (S, do first, disposable):** (1) throwaway corridor
  spike route: 5 portal frames + mixed-ratio plates, `useScroll/useTransform`;
  pass = Safari+Chrome+Firefox no flattening/z-fight/swallowed clicks, 60fps,
  5 index updates only. (2) hero-arc spike + log natural px size of all 5
  covers (450px ones cap plates at ≤560px); record cover↔media matches.
  (3) token-isolation check + baseline screenshots (public ×5 routes + /panel ×
  login/dashboard at 375/768/1440). Delete spikes before merge.
- **Phase 1 — Tokens/fonts/shell (M):** append `ed-*` `@theme` tokens +
  `[data-work-polarity]` runtime vars to `globals.css` (existing brutalist tokens
  untouched); create `lib/editorial/{tokens,format}.ts`,
  `components/editorial/{EditorialHeader,EditorialFooter,MediaPlate,Reveal,ProjectDot}.tsx`;
  load Instrument Serif in `(public)/layout.tsx` (wrapper variable), remove
  Archivo from root layout **only if** `/panel` layout + `/login` each mount the
  Archivo variable themselves (verify login!) — otherwise keep Archivo in root
  and accept the bytes (correctness > Gemini's font-download gate); swap
  `CursorBlob`/`PageTransition` out of `(public)/layout.tsx`; ESLint
  `no-restricted-imports` guard banning brutalist ui imports inside
  `(public)/**` + `components/editorial/**`. Amend docs (see §0). Done when:
  empty editorial shell renders, `/panel`+`/login` pixel-match baseline.
- **Phase 2 — /work Index+Ledger & /work/[slug] (M):** `lib/editorial/projects.ts`
  (media-dimension enrichment, 01..N indices, year range, prev/next),
  `WorkIndexView`, `WorkFilters`, `CaseStudyBody`; rewrite `(public)/work/page.tsx`
  (server-reads `searchParams` + polarity cookie) and `work/[slug]/page.tsx`
  (SSR monograph, metadata/OG). Done when filters deep-link, 0/1–3/5/20 mock
  datasets render, zero CLS, case study passes keyboard/SEO checks.
- **Phase 3 — ProjectOverlay (S):** `ProjectOverlay` + `ProjectLinkCard`
  (plain-click intercept, pushState/popstate close, focus trap + exact return,
  Next-piece, opaque scrim ≥80% obsidian so no HUD ghosting). Done when: instant
  open (zero network), Back closes in place, ⌘-click = real page, focus returns.
- **Phase 4 — PortalCorridor + polarity (L):** `PortalCorridor`,
  `WorkModeHeader` (Corridor|Index + polarity cookie write), `HoverOpenPill`;
  sticky `100svh` stage, ~90vh/project (≈450vh at 5), sliding-window DOM
  (±4 bays), solid-scrim bottom-left HUD, clickable tick rail, arrows +
  focus-scroll-into-bay, automatic Index fallback (mobile/reduced-motion/<5).
  Done when: clean in both polarities, no FOUC, keyboard-100% operable.
- **Phase 5 — Home (L):** `HeroArcStream`, `PerspectiveDeck`,
  `CapabilitiesBand`, `SelectedWorkCobalt`, `QuoteLedger`, `TeamTeaser`;
  add optional hero fields to `home.hero` schema (decision §3.13). Done when:
  LCP <2.5s, CLS <0.05, SSR H1 visible without JS, overlay parity with /work.
- **Phase 6 — /team & /contact (M):** `TeamGrid`, `ProcessLedger`,
  `EditorialContactForm` (reuse existing inquiry action/honeypot). Done when:
  missing-avatar states clean, form end-to-end works.
- **Phase 7 — QA (S–M):** screenshot matrix (375/768/1440 × home, work
  corridor-dark/light/index/ledger/overlay, case study, team, contact, panel
  regression), new look-test (§7), `npm run verify`, Lighthouse gates
  (perf ≥85 mobile/≥95 desktop, a11y ≥98). Update `docs/PROGRESS.md` honestly.

Retire-from-public (keep files for panel/login/styleguide, zero edits):
`Header`/`Footer` brutalist versions, `Barcode`, `Marquee`, `CursorBlob`,
`PageTransition`, `Sticker`, `FloatingShapes`, hard-shadow utilities, poster pages.

## 7. New look-test (replaces brutalist §7 for public routes; all must pass)

1. Title-over-artwork ≥4.5:1 at every scroll stop, both polarities (no Interference collisions).
2. Zero mid-grey dips; overlay scrim hides all HUD text behind it.
3. Mixed-aspect/low-res dignity: portrait uncropped, 450px covers never smeared >~1.3×.
4. Keyboard: full corridor traversal visible, focus ring unclipped, arrows work, Esc returns focus.
5. Mobile 375px: no tunnel, no h-overflow, metadata without hover, ≥44px targets, no iOS bar jumps.
6. Reduced-motion: composed static layouts, no frozen tilted cards.
7. Performance: no per-frame React state, 60fps scrub, font isolation (panel ≠ Instrument), Lighthouse gates above.
8. Distinctiveness + isolation: reads as NEOSTUDIO (paper/cobalt/acid-spark/matted craft), not a halvo/NULL clone; `/panel` pixel-identical to baseline.

## 8. Risks / honest limits / not building

- CSS corridor is straight-axial: no spline curves, no cloth-bent arc cards, no
  liquid unwarp morph into overlay (instant split fade instead). Safari traps:
  `overflow/filter/opacity/backdrop-filter` on `preserve-3d` ancestors flatten 3-D;
  cap `will-change` (iOS GPU memory); `next dev` vs build differences to verify in spike.
- 450px covers are the visual ceiling until ≥1200px masters are re-uploaded via
  `/panel` (highest-ROI non-code task; no schema change needed).
- Deliberately NOT in Phase 1: panel overhaul, Three.js/WebGL, motion-blur smear,
  orbital wheel, intercepting routes, `project_members` schema, medium/size/place
  columns, structured-block CMS rewrite of `body_md`, any new dependency.

## 9. Completion

All 8 phases (Phases 0–7) of the public Editorial Archivist overhaul are complete and verified:
- All public `(public)` routes (`/`, `/work`, `/work/[slug]`, `/team`, `/contact`, `/testimonials`) run on the Editorial Archivist system, enforced by ESLint across `src/app/(public)/**/*.{ts,tsx}` with `Archivo_Black` isolated to brutalist routes.
- Lighthouse hits Performance 100 / Accessibility 100 / SEO 100 / CLS 0 across all 6 public routes (desktop and mobile).
- `/login` pixel-matches baseline (`0.00` delta) and `/panel` layout/tokens remain isolated and intact (`panel-diff-1440.png`).
- Evidence lives in `docs/PROGRESS.md` and `docs/walkthrough-phase3*.md` through `docs/walkthrough-phase7-qa.md`.
