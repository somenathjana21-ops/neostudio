# Implementation plan — Design Overhaul Phase 5: Home

Date: 2026-12-18. Plan reference: `docs/DESIGN-OVERHAUL-PLAN.md` §3 (decisions 5, 11–14),
§4 (Home spec), §6 (Phase 5), §7 (look-test). Phase 0 carried findings: hero arc
re-spike math (PHASE0-REPORT.md §Spike 2).

## Scope

Replace the brutalist home (`src/app/(public)/page.tsx`) with the editorial home:

1. `HeroArcStream` — paper serif hero, ~200vh sticky stage on desktop; plates fan
   from a cluster to a wide row parked BELOW the H1 band (Phase 0 correction: plates
   never over the headline at rest, terminal size well under the 450px native covers,
   fixed matted 4:3 slots, portrait covers contained). Mobile = static stack +
   horizontal scroll-snap strip. Reduced-motion = un-pinned composed row.
2. `PerspectiveDeck` — manifesto statement (left) + category pills with counts;
   single-stack perspective pop-out of featured projects (right). Twin wing-stacks
   branch at ≥8 published (decision §3.12) — real code, unreachable at current count.
3. `CapabilitiesBand` — discipline strip (categories + tags from real data) +
   obsidian KPI ledger (counts/years derived from data, acid dot on dark only).
4. `SelectedWorkCobalt` — cobalt band, dynamic year-range label, max 8 projects,
   0px sharp matted plates → overlay.
5. `QuoteLedger` — hairline ledger rows from `home.testimonials`.
6. `TeamTeaser` — 4:5 portrait row, monogram fallback, link to /team.
7. Footer CTA = existing `EditorialFooter` (no new band).

## Hero motion architecture (the Phase 0 re-spike)

Phase 0 spike FAILED because plates scaled to 560px over the H1. New math:

- Geometry (plate terminal position) lives in CSS/inline `left`/`top` — the composed
  row IS the no-JS / SSR / reduced-motion / mobile state.
- Motion lives ONLY in a `transform` written by framer-motion MotionValues
  (cluster → arc lift → identity), neutralised on mobile/reduced-motion by a CSS
  `transform: none !important` media query. No mode state, no hydration mismatch,
  no layout flip → CLS-safe.
- Plate width `min(15vw, 230px)` → terminal ≈216px at 1440 (≤450px covers = no
  upscale; 2:3 portrait contained in a matted 4:3 slot).
- Sticky stage `100svh` inside a 200vh track, `md:` only; `overflow: clip`.
- LCP: H1 is SSR text; first plate gets Next.js 16 `preload` treatment.

## §3.13 micro-call (decided)

Add optional `editorialHeadline` / `editorialSubcopy` to `heroContentSchema`
(additive; `/panel` untouched and never breaks). Expose them in the `/panel` hero
form is DEFERRED to the panel overhaul (public overhaul scope excludes panel;
hard rule 1). Home uses code-fallback headline/subcopy until fields are set.

## Files

Create:
- `src/components/editorial/HeroArcStream.tsx`
- `src/components/editorial/PerspectiveDeck.tsx`
- `src/components/editorial/CapabilitiesBand.tsx`
- `src/components/editorial/SelectedWorkCobalt.tsx`
- `src/components/editorial/QuoteLedger.tsx`
- `src/components/editorial/TeamTeaser.tsx`
- `src/components/editorial/EditorialPortrait.tsx` — reusable portrait/monogram fallback
- `scripts/capture-phase5.mjs`
- `docs/walkthrough-phase5-home.md` (after verification)

Edit:
- `src/lib/shared/content.ts` — optional hero fields
- `src/app/globals.css` — `ed-hero-*` block (track/stage/band/plate-motion +
  mobile/reduced neutralisation), public focus scope, and the responsive deck
  fallback
- `src/app/(public)/layout.tsx` — mark the public shell as the editorial scope
  for the 2px focus rule
- `src/app/(public)/page.tsx` — full editorial rewrite (drop brutalist imports and
  leftover debug console.log)
- `src/components/editorial/TeamTeaser.tsx` — shared portrait fallback
- `src/components/editorial/ProjectOverlayHost.tsx` — deterministic overlay
  unmount/close parity found by Phase 5 QA
- `src/components/editorial/MediaPlate.tsx`, `WorkIndexView.tsx`, and
  `src/app/(public)/work/[slug]/page.tsx` — Next.js 16 image API update
- `docs/PROGRESS.md`, `docs/DESIGN-OVERHAUL-PLAN.md` — status

## Done when

- [x] `npm run verify` exits 0; invariant greps clean (raw hex, SERVICE_ROLE,
      NEXT_PUBLIC, `: any`, server-only, action guards)
- [x] SSR HTML contains the hero H1 (no-JS visible) — verified against raw response
- [x] Screenshots 375/768/1440: hero stops (cluster → mid → row), deck, capabilities,
      cobalt, quote ledger, team teaser; mobile strip; reduced-motion row; overlay
      opened from home; focus ring visible
- [x] H1 readable at every scroll stop, both states (no plate collision)
- [x] No horizontal overflow at 375; no console errors/hydration warnings
- [x] LCP / CLS measured (targets <2.5s / <0.05) on the production build
- [x] Overlay parity: click → overlay, Esc/Back closes, focus returns (same host as /work)
- [x] `/panel`, `/login`, `/styleguide` untouched (no edits outside (public) scope)
- [x] PROGRESS.md + walkthrough written honestly (NOT VERIFIED where applicable)