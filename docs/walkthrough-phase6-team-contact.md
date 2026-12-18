# Walkthrough — Design Overhaul Phase 6: Team + Contact

Date: 2026-12-18. Reference: `docs/DESIGN-OVERHAUL-PLAN.md` §4 (`/team`, `/contact`), §6 (Phase 6), and §7 (public look-test).

## What was built

Phase 6 replaced the neo-brutalist `/team` and `/contact` routes with the Editorial Archivist system. `/team` now opens on paper with an asymmetric serif intro (`Small roster. Senior hands.`), renders the real public roster from `getPublicTeamProfiles()` (narrow-selecting only `members(display_name)` while filtering `members.is_active = true`) in `TeamGrid` with matted `aspect-[4/5]` grayscale portraits, a framed serif monogram fallback (`EditorialPortrait`) when avatars are absent or fail to load, balanced 2-column mono skill lists, safe `http(s)`/`mailto` social links, an obsidian three-row `ProcessLedger`, and a cobalt closing band. `/contact` now uses a 45/55 obsidian/paper split (`EditorialContactForm`) with underline inputs, `ed-input-light` budget radio pills, AA `ed-flare` inline error reporting, an accessible confirmation panel, and suppression of the duplicate `QuickInquiryForm` inside `EditorialFooter` when on `/contact`.

## Evidence

All browser captures ran against a **Next.js 16.3.4 production build** (`npm run start`) in headless Edge via [`capture-phase6.mjs`](../scripts/capture-phase6.mjs). Machine-readable browser checks, keyboard traces, reduced-motion checks, and live form-persistence checks are in [`qa-results.json`](screenshots/design-overhaul-phase6/qa-results.json).

### `/team` — 1440px, 768px, 375px

- 1440px: [Top](screenshots/design-overhaul-phase6/team-1440-top.png) · [Full page](screenshots/design-overhaul-phase6/team-1440-fullpage.png) · [Keyboard focus](screenshots/design-overhaul-phase6/team-1440-focus.png)
- 768px: [Top](screenshots/design-overhaul-phase6/team-768-top.png) · [Full page](screenshots/design-overhaul-phase6/team-768-fullpage.png)
- 375px: [Top](screenshots/design-overhaul-phase6/team-375-top.png) · [Full page](screenshots/design-overhaul-phase6/team-375-fullpage.png)

### `/contact` — 1440px, 768px, 375px

- 1440px: [Initial](screenshots/design-overhaul-phase6/contact-1440-initial.png) · [Full page](screenshots/design-overhaul-phase6/contact-1440-fullpage.png) · [Budget pill + focus](screenshots/design-overhaul-phase6/contact-1440-focus.png) · [Timing error](screenshots/design-overhaul-phase6/contact-1440-error.png) · [Success state](screenshots/design-overhaul-phase6/contact-1440-success.png)
- 768px: [Initial](screenshots/design-overhaul-phase6/contact-768-initial.png) · [Full page](screenshots/design-overhaul-phase6/contact-768-fullpage.png)
- 375px: [Initial](screenshots/design-overhaul-phase6/contact-375-initial.png) · [Full page](screenshots/design-overhaul-phase6/contact-375-fullpage.png)

## Public look-test

| Criterion | `/team` (1440 / 768 / 375) | `/contact` (1440 / 768 / 375) |
|---|---|---|
| 1. Title-over-artwork ≥4.5:1 | PASS (solid `ed-paper`, `ed-obsidian`, `ed-cobalt` bands; no text over imagery) | PASS (solid `ed-obsidian` left, `ed-paper` right) |
| 2. Zero mid-grey dips / overlay scrim | PASS (sharp colour cuts; no overlay on route) | PASS (sharp colour cuts; `ed-input-light` interactive pill borders ≥3:1) |
| 3. Mixed-aspect / low-res dignity | PASS (Somenath B&W portrait uncropped in 4:5 at all 3 widths; Shiksha framed monogram fallback) | N/A (type- and form-only route) |
| 4. Keyboard traversal & unclipped rings | PASS (`12/12` tab stops `2px solid` + `2px` offset; acid ring on dark footer visible in `team-1440-focus.png`) | PASS (`18/18` tab stops `2px solid` + `2px` offset; cobalt ring + `✓` on selected budget pill in `contact-1440-focus.png`) |
| 5. Mobile 375px | PASS (`teamOverflow: 0`, `smallTargets: []`; iOS Safari bar jumps NOT VERIFIED) | PASS (`contactOverflow: 0`, `smallTargets: []`; iOS Safari bar jumps NOT VERIFIED) |
| 6. Reduced-motion | PASS by layout + JSON (`reducedMotion.matches: true`, no scroll-pinned or tilted elements; dedicated reduced-motion PNG NOT VERIFIED) | PASS by layout + JSON (`reducedMotion.matches: true`, static layout; dedicated reduced-motion PNG NOT VERIFIED) |
| 7. Performance / font isolation | NOT VERIFIED in Phase 6 (Lighthouse & `/panel` font-isolation belong to Phase 7 QA) | NOT VERIFIED in Phase 6 (belongs to Phase 7 QA) |
| 8. Distinctiveness + isolation | PASS public identity (`/panel` baseline diff belongs to Phase 7 QA) | PASS public identity (`/panel` baseline diff belongs to Phase 7 QA) |

## Functional and visual checks

- **Team roster query:** `getPublicTeamProfiles()` selects `members!inner(display_name)` only and filters `.eq("is_public", true).eq("members.is_active", true)`. Both public profiles render (`memberHeadings: 2`), `brokenImages: 0`, `unsafeLinks: 0`, `duplicateIds: 0`.
- **Contact inquiry action & anti-bot flow:**
  - Fast submit (<2.5s) was rejected with `"Submission rejected: please take a moment before submitting."`, displayed the AA `ed-flare` inline alert (`contact-1440-error.png`), preserved entered values, and created `0` rows (`rowsAfterTimingError: 0`).
  - Valid submit after >2.5s persisted `1` row with selected budget (`"$15K - $35K (FULL ARCHITECTURE)"`), replaced the form with the `We have it.` status panel (`contact-1440-success.png`), restored the form via `Send another brief`, and deleted the temporary QA inquiry row before exiting.
  - Honeypot field is `aria-hidden="true"`, `tabIndex={-1}`, and hidden; `hasTypeField: false` (intentional per `docs/05-FEATURES.md` A5 and `inquiries` schema); `hasFooterForm: false` (no duplicate quick-inquiry form on `/contact`).
- **Accessibility & console:** `smallTargets: { team: [], contact: [] }` (all visible non-footer controls ≥44×44px); `consoleErrors: []`, `pageErrors: []`.

## Gate

- `npm run verify` (`typecheck`, `lint`, `build`): **PASS** (exit 0).
- Invariants (`gatekeeper`): **GATE PASS** — 0 raw 6-digit hex colors in `src/**/*.{ts,tsx}`, `SERVICE_ROLE` confined to `src/lib/server/{env,supabase}.ts`, `NEXT_PUBLIC` limited to `NEXT_PUBLIC_SITE_URL`, 0 `: any`, `import "server-only";` in all 22 `src/lib/server/**/*.ts` files, and `requireMember` / `requireAdmin` guards on all panel mutations (`submitInquiryAction` intentionally public).
- Independent `art-director` re-audit: **PASS** (0 Rebuild, 0 Major).

## Deferred / NOT VERIFIED

- Native Safari and Firefox rendering were **NOT VERIFIED**.
- Physical iOS Safari viewport-bar behaviour and 60fps hardware verification were **NOT VERIFIED**.
- Populated member `socials` (`Elsewhere` links on `/team`) and broken-avatar `onError` fallback were verified in code/URL validation (`getSocialLink`) rather than live DB data because the two active public profiles currently have no social URLs set.
- Dedicated reduced-motion PNGs, Lighthouse audits (Perf ≥85 mobile / ≥95 desktop, A11y ≥98), font-isolation verification, and `/panel` baseline regression screenshots are scheduled for **Phase 7 (QA)**.
