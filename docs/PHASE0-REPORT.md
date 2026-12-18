# Phase 0 Report — Design Overhaul Spikes

Date: 2026-12-18. Scope: disposable spikes + cover audit + baselines ONLY.
No `globals.css`, route, token, or panel changes were made. Spike route
`src/app/spike-phase0/` was deleted after verification (not merged).
Screenshots: `C:\Users\somen\AppData\Local\Temp\opencode\neostudio-phase0\`
(baseline-*.png ×5 routes, spike-corridor-*.png ×4, spike-hero-*.png ×2).
Browser viewport for all captures: 875×660 (Chromium in-app). 375/768/1440
matrix is Phase 7 work — baselines here are single-width, honestly recorded.

## Cover audit (verified: natural px size of every published cover, via /work DOM)

| # | Project (slug) | Natural size | Aspect | Note |
|---|---|---|---|---|
| 1 | FIRESENSE WEBSITE (`firesense-company`) | 1024×1024 | 1:1 | OK ≥1200? No — 1024 wide |
| 2 | EDITORIAL ILLUSTRATION (`hyper-ledger`) | 450×338 | 4:3 | **Low-res — cap plates ≤560px** |
| 3 | LUXE (`luxe-cp`) | 450×338 | 4:3 | **Low-res — cap plates ≤560px** |
| 4 | JOOSSI (`joossi-io`) | 1024×768 | 4:3 | OK |
| 5 | Based Graphic Designs (`based-graphic-designs`) | 1024×1536 | 2:3 portrait | Tall — matted contain slot required |

Exactly 5 published projects (all featured). `project_media.width/height`
exists for media rows; `cover_url` alone has no dimensions → Phase 2
`MediaPlate` must inherit media dims on URL match, else matted `object-contain`.

## Spike 1 — Portal-Frame Corridor (CSS preserve-3d + framer-motion useScroll)

Structure tested: 450vh scroll track → sticky `100svh` stage → `perspective:1100px`
wrapper (no overflow/filter/opacity) → `preserve-3d` scene driven by
`useTransform(scrollYProgress → translateZ 0→560px)`; 5 recessed 1px portal
frames (`translateZ -140px` steps) with flat alternating plates; discrete index
via `useMotionValueEvent` (state changes only on index change).

Results (Chromium):
- PASS — frames recede correctly, scene advances toward camera on scroll
  (spike-corridor-0/25/50/100.png).
- PASS — click hit-testing: real `<a>` plate at depth clicked via pointer;
  handler fired (`last click: firesense-company`), no navigation (preventDefault in spike).
- PASS (mechanism) — discrete updates only: instant scroll jumps recorded
  1→2→3 updates. Continuous-scroll ≤5 claim: NOT VERIFIED by jump test (method artifact).
- FAIL/LESSON — deep-bay plates on the same side visually stack/clutter behind
  the foreground plate. Real build needs: inner-image fog (opacity on the img
  wrapper only, never on preserve-3d ancestors), vertical side offsets, and
  sliding-window mounting (±4 bays) per plan §6 Phase 4.
- NOT VERIFIED — Safari/Firefox (only in-app Chromium available); 60fps/perf
  trace (trace run interrupted by dev-server restart; no measurements taken);
  375px mobile (corridor is desktop-only by design — mobile gets Index Grid).

## Spike 2 — Hero Arc (~200vh, plates capped min(65vw,560px))

- PASS (mechanism) — 5 plates fan/scale along scroll via MotionValue template transforms.
- **FAIL against locked criterion** — at 100% progress plates fully bury the H1
  (spike-hero-100.png), and the 2:3 portrait plate dominates (tall aspect at
  560px wide = ~840px tall). At 50% the H1 is still partly readable.
  Phase 5 must: end-scale ≤~0.7, wider final spread, plates park below/beside
  the H1 band (never over it at rest), and use fixed matted 4:3 slots with
  `object-contain` so portrait covers cannot dominate. Re-spike hero math in Phase 5.

## Spike 3 — Token/font isolation baseline (pre-change reference for Phase 1)

Baseline computed styles captured on `/login` (panel-adjacent, unauthenticated):
`--paper #f2efe4`, `--ink #0b0b0b`, `--acid #c9f227`, `--electric #2b4bff`,
`--font-display "Archivo Black"`, body bg `rgb(242,239,228)`, H1 Archivo Black.
Confirmed: `/login` depends on root-layout Archivo Black — Phase 1 font
isolation must mount the Archivo variable in panel layout AND login, or keep
Archivo in root (trade-off recorded in plan §6). `/panel` dashboard baseline:
NOT VERIFIED (requires a member code; none used/invented).
375/768/1440 baselines: NOT TAKEN (single-width browser); Phase 1 done-gate
requires re-capture at all three widths before/after.

## Gate

Spike code deleted before this report. `npm run verify` result: see
`docs/PROGRESS.md` entry / commit message for this phase. (Run after deletion —
spike route must not ship.)

## Recommendation

Proceed to Phase 1 per `docs/DESIGN-OVERHAUL-PLAN.md` §6, with two carried
findings: (1) corridor needs fog + sliding-window mounting from the start;
(2) hero arc needs a re-spike with the corrected end-state math before
committing Phase 5.
