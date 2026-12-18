# Implementation Plan — Design Overhaul Phase 5 (Home)

## Scope

Replace the brutalist public home with the Editorial Archivist home described in `docs/DESIGN-OVERHAUL-PLAN.md` §4 and §6 Phase 5. Use real site content and Supabase project/team data; keep the existing public shell and inquiry flow.

## Files

### Create

- `src/components/editorial/HeroArcStream.tsx` — paper serif hero, desktop cluster-to-row scroll arc, mobile scroll-snap strip, reduced-motion row.
- `src/components/editorial/PerspectiveDeck.tsx` — manifesto plus responsive perspective/static project deck.
- `src/components/editorial/CapabilitiesBand.tsx` — real discipline strip and obsidian KPI ledger.
- `src/components/editorial/SelectedWorkCobalt.tsx` — cobalt selected-work band and shared overlay links.
- `src/components/editorial/QuoteLedger.tsx` — hairline testimonial ledger.
- `src/components/editorial/TeamTeaser.tsx` — portrait row with link to the full roster.
- `src/components/editorial/EditorialPortrait.tsx` — reusable portrait plate with broken/missing monogram fallback.
- `scripts/capture-phase5.mjs` — production Chromium QA capture.
- `docs/implementation-plan-phase5.md` and `docs/walkthrough-phase5-home.md` — phase plan and evidence.

### Modify

- `src/app/(public)/page.tsx` — compose the editorial home from real data.
- `src/app/(public)/layout.tsx` — mark the public shell for the editorial focus scope.
- `src/app/globals.css` — hero track, public focus, and responsive deck rules.
- `src/lib/shared/content.ts` — optional additive editorial hero copy fields.
- `src/components/editorial/MediaPlate.tsx`, `ProjectOverlayHost.tsx`, and `WorkIndexView.tsx` — Next.js 16 image API update plus deterministic overlay close/media load.
- `src/app/(public)/work/[slug]/page.tsx` — update the shared image prop after the Next.js 16 deprecation.
- `docs/PROGRESS.md` and `docs/DESIGN-OVERHAUL-PLAN.md` — phase status.

## Done when

- The server response contains the editorial H1 and no layout gate depends on JavaScript.
- Hero, deck, capabilities, selected work, quotes, and team teaser use real data.
- The desktop hero has cluster, mid-arc, and terminal-row states without H1 collisions.
- Mobile uses a static project strip and a non-overlapping deck; reduced motion is static and unpinned.
- Every interactive target is reachable with a visible 2px focus ring.
- The selected-work cards open the shared overlay; Escape closes it and returns focus to the exact card.
- No horizontal page overflow at 375 and no console/runtime/hydration errors.
- LCP is below 2.5s and CLS below 0.05 on desktop and mobile production builds.
- `npm run verify` exits 0 and browser artifacts exist for 375, 768, and 1440.

## Verification result

- `npm run verify` — PASS.
- Gatekeeper — build and Phase 5-sensitive invariants PASS; two pre-existing literal rule conflicts documented in the walkthrough.
- Production Chromium QA — PASS: full 375/768/1440 matrix, reduced motion, overlay open/close/focus return, keyboard focus, no overflow, no console errors.
- Lighthouse 13.9.0 — desktop and mobile performance/accessibility 100; LCP 240ms/881ms; CLS 0.
- Artifacts and look test: `docs/walkthrough-phase5-home.md` and `docs/screenshots/design-overhaul-phase5/`.
- Independent art director — PASS across all 30 refreshed captures; every visible image completed, the full-page captures have no sticky-state hole, and no visual blocker remains.
- Deferred honestly: native Safari/Firefox, physical-device 60fps capture, and an authenticated `/panel` image diff.
