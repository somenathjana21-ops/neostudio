# Implementation Plan — Design Overhaul Phase 7 (Final Cleanup + Full QA)

Date: 2026-12-18. Reference: `docs/DESIGN-OVERHAUL-PLAN.md` §3, §5, §6 (Phase 7), and §7 (public look-test).

## Scope

Complete the final cleanup deferred from earlier phases and run the full Design Overhaul Phase 7 QA matrix across public editorial routes and brutalist regression routes (`/panel`, `/login`, `/styleguide`, `not-found`).

## Files

### Created
- `src/lib/shared/fonts.ts` — `Archivo_Black` loader isolated for brutalist routes.
- `src/components/editorial/EditorialMarkdown.tsx` — editorial markdown renderer replacing brutalist `MarkdownRenderer` on `/work/[slug]`.
- `scripts/capture-phase7.mjs` — production-build Phase 7 screenshot, regression, font-isolation, and baseline pixel-diff runner.
- `scripts/lighthouse-phase7.mjs` — Lighthouse 13.9.0 desktop + mobile runner across all 6 public routes.
- `docs/walkthrough-phase7-qa.md` — final QA evidence and honest `NOT VERIFIED` log.

### Modified
- `src/app/(public)/testimonials/page.tsx`, `src/components/editorial/QuoteLedger.tsx` — Editorial Archivist migration + deduplicated eyebrow.
- `src/app/(public)/work/[slug]/page.tsx`, `src/app/(public)/work/[slug]/CaseStudyGallery.tsx` — `EditorialMarkdown`, ≥44px discipline tag targets, upright serif lead summary, `.ed-focus-dark` + opaque `bg-ed-obsidian` lightbox scrim.
- `eslint.config.mjs` — extended `no-restricted-imports` to `src/app/(public)/**/*.{ts,tsx}`.
- `src/app/layout.tsx`, `src/app/(public)/layout.tsx`, `src/app/(panel)/panel/layout.tsx`, `src/app/login/page.tsx`, `src/app/styleguide/page.tsx`, `src/app/error.tsx`, `src/app/not-found.tsx` — isolated `Archivo_Black` to brutalist routes.
- `docs/PROGRESS.md`, `docs/DESIGN-OVERHAUL-PLAN.md` — marked Phase 7 and Design Overhaul complete.

## Verification result

PASS — `npm run verify` exit 0, independent `gatekeeper` GATE PASS, independent `art-director` PASS, Lighthouse 100 Perf / 100 A11y / 0 CLS across all 6 public routes (desktop + mobile). Evidence in `docs/walkthrough-phase7-qa.md` and `docs/screenshots/design-overhaul-phase7/`.
