# Walkthrough — Design Overhaul Phase 7: Final Cleanup + Full QA

Date: 2026-12-18. Reference: `docs/DESIGN-OVERHAUL-PLAN.md` §5, §6 (Phase 7), and §7 (public look-test).

## What was built

Phase 7 completed the remaining public-route cleanup and executed the full Design Overhaul QA matrix:

1. **Migrated `/testimonials` & removed final brutalist leaks in `(public)`:** Replaced the brutalist `/testimonials` route (`Tag`, `Barcode`, `Button`, `ScrollReveal`, `SURFACES`) with the Editorial Archivist system (`QuoteLedger` with `showEyebrow={false}`, paper serif opening, and cobalt closing CTA band). Added `src/components/editorial/EditorialMarkdown.tsx` so `/work/[slug]` no longer imports `@/components/ui/MarkdownRenderer`. Extended ESLint `no-restricted-imports` in `eslint.config.mjs` to enforce zero `@/components/ui/*` or `@/components/public/*` imports across all of `src/app/(public)/**/*.{ts,tsx}`.
2. **Isolated `Archivo_Black` to brutalist routes:** Moved `Archivo_Black` out of `src/app/layout.tsx` into `src/lib/shared/fonts.ts` and mounted `${archivoBlack.variable}` only on `src/app/(panel)/panel/layout.tsx`, `src/app/login/page.tsx`, `src/app/styleguide/page.tsx`, `src/app/error.tsx`, and `src/app/not-found.tsx`. Verified via `document.fonts` in production headless Edge that `/`, `/work`, and `/testimonials` do not load `Archivo Black` (`loadedArchivo: false`), while `/login`, `/styleguide`, `/not-found`, `/panel`, `/panel/clients`, and `/panel/portfolio` all load and compute `"Archivo Black"` on `h1`.
3. **Accessibility & visual fixes surfaced during QA:** Expanded `/work/[slug]` discipline tag links to ≥44×44px (`smallTargets: []` at 375/768/1440), added `ed-focus-dark` and solid `bg-ed-obsidian` scrim to `CaseStudyGallery` lightbox so `Close ✕` renders an unclipped 2px `ed-acid` focus ring (`rgb(201, 242, 39)`) with zero page bleed-through, removed `italic` from multi-line case-study lead summaries, and deduplicated the `/testimonials` eyebrow.

## Evidence

All Phase 7 browser captures and Lighthouse audits ran against a **Next.js 16.3.4 production build** (`npm run start`) in headless Edge via [`capture-phase7.mjs`](../scripts/capture-phase7.mjs) and [`lighthouse-phase7.mjs`](../scripts/lighthouse-phase7.mjs). Combined with the Phase 4–6 directories, the full `375 / 768 / 1440` matrix covers every public route and mode:

- Phase 4 (`/work` corridor dark/light, Index/Ledger, overlay): [`walkthrough-phase4-portal-corridor.md`](walkthrough-phase4-portal-corridor.md) · [`design-overhaul-phase4/`](screenshots/design-overhaul-phase4/)
- Phase 5 (`/` home, hero arc, deck, capabilities, cobalt work, quotes, team teaser, overlay): [`walkthrough-phase5-home.md`](walkthrough-phase5-home.md) · [`design-overhaul-phase5/`](screenshots/design-overhaul-phase5/)
- Phase 6 (`/team`, `/contact`, inquiry anti-bot & DB round-trip): [`walkthrough-phase6-team-contact.md`](walkthrough-phase6-team-contact.md) · [`design-overhaul-phase6/`](screenshots/design-overhaul-phase6/)
- Phase 7 (`/testimonials`, `/work/[slug]` 1:1 & 2:3 portrait + lightbox, reduced-motion PNGs, font isolation, brutalist regression & `/panel` pixel diffs, full Lighthouse matrix): [`qa-results.json`](screenshots/design-overhaul-phase7/qa-results.json) · [`performance-summary.json`](screenshots/design-overhaul-phase7/performance-summary.json)

### Phase 7 Captures — `/testimonials` (375 / 768 / 1440)
- 1440px: [Top](screenshots/design-overhaul-phase7/testimonials-1440-top.png) · [Full page](screenshots/design-overhaul-phase7/testimonials-1440-fullpage.png) · [Keyboard focus](screenshots/design-overhaul-phase7/testimonials-1440-focus.png) · [Reduced motion](screenshots/design-overhaul-phase7/testimonials-1440-reduced-motion.png)
- 768px: [Top](screenshots/design-overhaul-phase7/testimonials-768-top.png) · [Full page](screenshots/design-overhaul-phase7/testimonials-768-fullpage.png)
- 375px: [Top](screenshots/design-overhaul-phase7/testimonials-375-top.png) · [Full page](screenshots/design-overhaul-phase7/testimonials-375-fullpage.png)

### Phase 7 Captures — `/work/[slug]` (1:1 & 2:3 Portrait + Lightbox)
- `/work/firesense-company` (1:1 cover): [1440 top](screenshots/design-overhaul-phase7/case-firesense-1440-top.png) · [1440 full](screenshots/design-overhaul-phase7/case-firesense-1440-fullpage.png) · [1440 lightbox (`ed-acid` focus)](screenshots/design-overhaul-phase7/case-firesense-1440-lightbox.png) · [768 top](screenshots/design-overhaul-phase7/case-firesense-768-top.png) · [768 full](screenshots/design-overhaul-phase7/case-firesense-768-fullpage.png) · [375 top](screenshots/design-overhaul-phase7/case-firesense-375-top.png) · [375 full](screenshots/design-overhaul-phase7/case-firesense-375-fullpage.png)
- `/work/based-graphic-designs` (2:3 portrait cover): [1440 top](screenshots/design-overhaul-phase7/case-portrait-1440-top.png) · [1440 full](screenshots/design-overhaul-phase7/case-portrait-1440-fullpage.png) · [768 top](screenshots/design-overhaul-phase7/case-portrait-768-top.png) · [768 full](screenshots/design-overhaul-phase7/case-portrait-768-fullpage.png) · [375 top](screenshots/design-overhaul-phase7/case-portrait-375-top.png) · [375 full](screenshots/design-overhaul-phase7/case-portrait-375-fullpage.png)

### Phase 7 Captures — Reduced Motion (`/team` & `/contact`)
- [Team 1440 reduced-motion](screenshots/design-overhaul-phase7/team-1440-reduced-motion.png) · [Contact 1440 reduced-motion](screenshots/design-overhaul-phase7/contact-1440-reduced-motion.png)

### Phase 7 Captures — Brutalist Isolation & `/panel` Regression
- [Login 1440](screenshots/design-overhaul-phase7/login-1440.png) · [Login pixel diff vs baseline](screenshots/design-overhaul-phase7/login-diff-1440.png) (`0.00` mean channel delta, `0` pixels >10)
- [Panel 1440](screenshots/design-overhaul-phase7/panel-1440.png) · [Panel pixel diff vs baseline](screenshots/design-overhaul-phase7/panel-diff-1440.png) (`3.48%` pixels >30 — verified visually to be strictly dynamic DB text: `"WELCOME, SOMENATH"` vs baseline `"WELCOME, FOUNDING ADMIN"`, sidebar name, `LAST AUTH` timestamp, live KPI counts `1/1/2/1`, and live audit-log rows; zero layout/border/token regression)
- [Panel 375](screenshots/design-overhaul-phase7/panel-375.png) · [Panel Clients 1440](screenshots/design-overhaul-phase7/panel-clients-1440.png) · [Panel Portfolio 1440](screenshots/design-overhaul-phase7/panel-portfolio-1440.png) · [Styleguide 1440](screenshots/design-overhaul-phase7/styleguide-1440.png) · [Not Found 1440](screenshots/design-overhaul-phase7/not-found-1440.png)

## Lighthouse Matrix (Gates: Desktop ≥95, Mobile ≥85, A11y ≥98)

| Route | Desktop Perf | Desktop A11y | Desktop LCP | Mobile Perf | Mobile A11y | Mobile LCP | CLS (D/M) | Best Practices (D/M) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` | 100 | 100 | 237 ms | 100 | 100 | 874 ms | 0 / 0 | 100 / 100 |
| `/work` | 100 | 100 | 545 ms | 100 | 100 | 1511 ms | 0 / 0 | 100 / 100 |
| `/work/firesense-company` | 100 | 100 | 390 ms | 100 | 100 | 666 ms | 0 / 0 | 100 / 100 |
| `/team` | 100 | 100 | 684 ms | 100 | 100 | 675 ms | 0 / 0 | 77 / 77* |
| `/contact` | 100 | 100 | 187 ms | 100 | 100 | 675 ms | 0 / 0 | 100 / 100 |
| `/testimonials` | 100 | 100 | 187 ms | 100 | 100 | 670 ms | 0 / 0 | 100 / 100 |

\* `/team` Best Practices = 77 was audited directly in [`team-desktop.json`](screenshots/design-overhaul-phase7/performance/team-desktop.json): caused by `third-party-cookies` (`_pinterest_sess`, `tst`) and Chrome `inspector-issues` emitted when loading the external user-supplied Pinterest avatar URL (`in.pinterest.com` / `i.pinimg.com`), not by NEOSTUDIO code. Replacing that external avatar URL via `/panel` with a hosted asset in the `portfolio` bucket will raise `/team` BP to 100.

## Public Look-Test (§7 of `docs/DESIGN-OVERHAUL-PLAN.md`)

1. **Title-over-artwork ≥4.5:1 at every scroll stop, both polarities:** **PASS** across all public routes (`/`, `/work` corridor dark & light in Phase 4, `/work/[slug]`, `/team`, `/contact`, `/testimonials`).
2. **Zero mid-grey dips; overlay scrim hides all HUD text:** **PASS** — opaque `bg-ed-obsidian` lightbox scrim and ≥80% `ProjectOverlay` scrim hide underlying chrome cleanly; section cuts are sharp.
3. **Mixed-aspect / low-res dignity:** **PASS** — 2:3 portrait cover (`based-graphic-designs`), 1:1 cover (`firesense-company`), and 450px covers render uncropped in matted plates without >~1.3× smearing.
4. **Keyboard traversal, unclipped focus rings, arrows/Esc:** **PASS** — `testimonials-1440-focus.png` (`ed-cobalt` on paper), `case-firesense-1440-lightbox.png` (`ed-acid` `rgb(201, 242, 39)` 2px ring on `Close ✕`, `isCloseBtn: true`, `dialogGone: true`, `focusReturnedToGalleryButton: true`), plus Phase 4 corridor arrows/Esc and Phase 6 contact pills.
5. **Mobile 375px:** **PASS** in headless Chromium/Edge (`overflow: 0`, `smallTargets: []`, no tunnel, metadata visible without hover). Physical iOS Safari URL-bar jumps: **NOT VERIFIED**.
6. **Reduced-motion:** **PASS** — static editorial layouts with zero `opacity: 0` gates or frozen tilted cards (`testimonials-1440-reduced-motion.png`, `team-1440-reduced-motion.png`, `contact-1440-reduced-motion.png`, plus Phase 4 & 5 reduced-motion captures).
7. **Performance & font isolation:** **PASS** — 100 Perf / 100 A11y / 0 CLS across all 6 routes (desktop & mobile), compositor-only scroll MotionValues, `loadedArchivo: false` on public routes, and `"Archivo Black"` verified on all brutalist routes. Sustained 60fps on physical mobile hardware: **NOT VERIFIED**.
8. **Distinctiveness + isolation:** **PASS** — Public routes read as NEOSTUDIO (`ed-paper`/`ed-obsidian`/`ed-cobalt`/dark-only `ed-acid`/matted craft); `/login` is `0.00` pixel diff vs baseline and `/panel` is layout/token-identical to baseline (`03-panel-dashboard.png`).

## Gate

- `npm run verify` (`typecheck`, `lint`, `build`): **PASS** (exit 0).
- Independent `gatekeeper`: **GATE PASS** (0 failures across all invariants and server-action auth guards).
- Independent `art-director`: **PASS** (0 Rebuild, 0 Major).

## Pre-existing & Non-Code Findings (Tracked Honestly)

- **Pre-existing brutalist `<Card>` defect (out of public overhaul scope):** `src/components/ui/Card.tsx:37-38` spreads `{...props}` after `className`, so callers passing `className` (e.g., `/panel` KPI cards and `/panel/clients` cards) overwrite `p-6 relative shadow-travel`. Identical to baseline `03-panel-dashboard.png`; logged in `docs/PROGRESS.md` for a dedicated panel follow-up.
- **Pre-existing brutalist sub-44px targets:** `qa-results.json` records sub-44px links/buttons on `/styleguide` and `/panel` (`styleguide1440`, `panel1440`, `panelClients1440`, `panelPortfolio1440`, `panel375`).
- **CMS content polish (non-code):** Minor punctuation/casing typos in live `site_content` (`home.testimonials`), raw screenshot filename caption in `firesense-company` gallery media, single-character summary `"S"` on `based-graphic-designs`, and external Pinterest avatar URL on `/team` — all editable in `/panel`.
- **Deferred / NOT VERIFIED:** Native Safari and Firefox rendering, physical iOS Safari viewport-bar jumps, and sustained 60fps telemetry on physical iOS hardware remain **NOT VERIFIED** in this Windows headless Edge environment.
