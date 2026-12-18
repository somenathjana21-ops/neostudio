# Walkthrough — Design Overhaul Phase 4: PortalCorridor + polarity

## What was built

`/work` now opens as an obsidian Portal-Frame Z-Depth Corridor on desktop when the filtered archive contains at least five projects. The corridor uses a sticky `100svh` stage inside a 450vh track, CSS 3-D portal frames, mixed-ratio project plates, a solid lower-left HUD, and a clickable right-edge tick rail. Scroll transforms stay in Framer Motion values; React state changes only when the discrete project index changes. The sun/moon control switches the whole work surface between obsidian and paper without a colour transition, persists in `neostudio_work_polarity`, and is read by the server so the first paint keeps the saved polarity. Mobile, reduced-motion, and fewer-than-five-project views fall back to the paper Index/Ledger.

## Evidence set

The final browser pass ran against a **Next.js production build** at `localhost:3001`; the Next.js development indicator is absent from every capture. Machine-readable browser results are in [`qa-results.json`](screenshots/design-overhaul-phase4/qa-results.json). Lighthouse reports and the sampled Chromium trace summary are in [`performance-summary.json`](screenshots/design-overhaul-phase4/performance-summary.json).

### Paper Index

- [375px — work Index](screenshots/design-overhaul-phase4/work-index-375.png)
- [768px — work Index](screenshots/design-overhaul-phase4/work-index-768.png)
- [1440px — work Index](screenshots/design-overhaul-phase4/work-index-1440.png)

### Portal corridor

Representative captures:

- [768px — obsidian corridor](screenshots/design-overhaul-phase4/work-corridor-dark-768.png)
- [1440px — obsidian corridor](screenshots/design-overhaul-phase4/work-corridor-dark-1440.png)
- [768px — paper corridor](screenshots/design-overhaul-phase4/work-corridor-light-768.png)
- [1440px — paper corridor](screenshots/design-overhaul-phase4/work-corridor-light-1440.png)

All five discrete scroll stops are captured in both polarities:

| Width | Polarity | Stop 01 | Stop 02 | Stop 03 | Stop 04 | Stop 05 |
|---|---|---|---|---|---|---|
| 768 | Obsidian | [01](screenshots/design-overhaul-phase4/work-corridor-dark-768-stop-01.png) | [02](screenshots/design-overhaul-phase4/work-corridor-dark-768-stop-02.png) | [03](screenshots/design-overhaul-phase4/work-corridor-dark-768-stop-03.png) | [04](screenshots/design-overhaul-phase4/work-corridor-dark-768-stop-04.png) | [05](screenshots/design-overhaul-phase4/work-corridor-dark-768-stop-05.png) |
| 768 | Paper | [01](screenshots/design-overhaul-phase4/work-corridor-light-768-stop-01.png) | [02](screenshots/design-overhaul-phase4/work-corridor-light-768-stop-02.png) | [03](screenshots/design-overhaul-phase4/work-corridor-light-768-stop-03.png) | [04](screenshots/design-overhaul-phase4/work-corridor-light-768-stop-04.png) | [05](screenshots/design-overhaul-phase4/work-corridor-light-768-stop-05.png) |
| 1440 | Obsidian | [01](screenshots/design-overhaul-phase4/work-corridor-dark-1440-stop-01.png) | [02](screenshots/design-overhaul-phase4/work-corridor-dark-1440-stop-02.png) | [03](screenshots/design-overhaul-phase4/work-corridor-dark-1440-stop-03.png) | [04](screenshots/design-overhaul-phase4/work-corridor-dark-1440-stop-04.png) | [05](screenshots/design-overhaul-phase4/work-corridor-dark-1440-stop-05.png) |
| 1440 | Paper | [01](screenshots/design-overhaul-phase4/work-corridor-light-1440-stop-01.png) | [02](screenshots/design-overhaul-phase4/work-corridor-light-1440-stop-02.png) | [03](screenshots/design-overhaul-phase4/work-corridor-light-1440-stop-03.png) | [04](screenshots/design-overhaul-phase4/work-corridor-light-1440-stop-04.png) | [05](screenshots/design-overhaul-phase4/work-corridor-light-1440-stop-05.png) |

### Keyboard focus evidence

- [375px — focused Index project](screenshots/design-overhaul-phase4/work-focus-index-375.png)
- [768px — focused Index project](screenshots/design-overhaul-phase4/work-focus-index-768.png)
- [1440px — focused Index project](screenshots/design-overhaul-phase4/work-focus-index-1440.png)
- [768px — focused obsidian corridor plate](screenshots/design-overhaul-phase4/work-focus-corridor-dark-768.png)
- [1440px — focused obsidian corridor plate](screenshots/design-overhaul-phase4/work-focus-corridor-dark-1440.png)
- [768px — focused paper corridor plate](screenshots/design-overhaul-phase4/work-focus-corridor-light-768.png)
- [1440px — focused paper corridor plate](screenshots/design-overhaul-phase4/work-focus-corridor-light-1440.png)

### Responsive and reduced-motion fallbacks

- [375px — mobile corridor request resolves to the paper Index](screenshots/design-overhaul-phase4/work-mobile-fallback-375.png)
- [1440px — reduced-motion resolves to the static paper Index](screenshots/design-overhaul-phase4/work-reduced-motion-1440.png)

### Project overlay

- [375px — project overlay](screenshots/design-overhaul-phase4/project-overlay-375.png)
- [768px — stacked project overlay](screenshots/design-overhaul-phase4/project-overlay-768.png)
- [1440px — split project overlay](screenshots/design-overhaul-phase4/project-overlay-1440.png)
- [768px — overlay opened over the obsidian corridor](screenshots/design-overhaul-phase4/project-overlay-corridor-dark-768.png)
- [1440px — overlay opened over the obsidian corridor](screenshots/design-overhaul-phase4/project-overlay-corridor-dark-1440.png)
- [1440px — overlay opened over the paper corridor](screenshots/design-overhaul-phase4/project-overlay-corridor-light-1440.png)

### Isolation and performance

- [Login — current brutalist isolation capture](screenshots/design-overhaul-phase4/login-isolation-1440.png)
- [Login — amplified pixel difference](screenshots/design-overhaul-phase4/login-isolation-diff-1440.png)
- [Login comparison metrics](screenshots/design-overhaul-phase4/login-isolation-comparison.json)
- [Performance summary](screenshots/design-overhaul-phase4/performance-summary.json)
- [44px target audit](screenshots/design-overhaul-phase4/target-audit.json)
- [Desktop Lighthouse report](screenshots/design-overhaul-phase4/performance/lighthouse-desktop.json)
- [Mobile Lighthouse report](screenshots/design-overhaul-phase4/performance/lighthouse-mobile.json)

## Look test — public replacement (§7 of the design overhaul plan)

### Paper Index

1. **Title-over-artwork contrast: YES.** Ink text sits on paper/stone surfaces at AA contrast; project media never carries body copy.
2. **No mid-grey dips: YES.** The paper surface and its hairline rules switch discretely; no translucent polarity transition is used.
3. **Mixed-aspect dignity: YES.** Covers retain their stored ratios, portraits use contained rendering, and low-resolution media is not force-cropped.
4. **Keyboard operation: YES.** Every project remains a real link with a visible 2px focus ring, 44px minimum targets, and exact focus return after the overlay closes. The focused-state captures and `qa-results.json` show `:focus-visible=true`.
5. **Mobile 375px: YES.** The mobile request renders one column, keeps the metadata visible without hover, and has no horizontal overflow.
6. **Reduced motion: YES.** The corridor is hidden and the paper Index remains a static, composed layout.
7. **Performance: MEASURED GATES PASS; continuous 60fps NOT VERIFIED.** No per-scroll-frame React state is used. Production Lighthouse scored performance 100/99 and accessibility 100 on desktop/mobile emulation, with CLS 0.
8. **Distinctiveness and isolation: YES for the public route.** The matted archive, hairline ledger, and Instrument Serif hierarchy read as NEOSTUDIO editorial work rather than a generic card grid. The brutalist login remains visually isolated; its current/baseline comparison differs on only 0.024% of pixels by more than 10 per channel, attributable to the animated noise overlay. No panel/login/styleguide component source changed. An authenticated `/panel` image diff remains deferred to the final QA phase.

### Portal corridor

1. **Title-over-artwork contrast: YES.** The HUD has an opaque obsidian/stone scrim in both polarities, so the project title never depends on artwork contrast. All five stops are captured in both polarities at both desktop widths.
2. **No mid-grey dips: YES.** Polarity, chips, dots, focus rings, and tick colours swap together without a colour transition. Corridor-origin overlay captures confirm the scrim removes readable HUD text behind the panel.
3. **Mixed-aspect dignity: YES.** The active plate uses a 4:3 editorial slot with the stored cover dimensions and contained rendering.
4. **Keyboard operation: YES.** Arrow keys, Home, and End move the active project; rapid Arrow presses are retained; tick buttons, plates, and HUD arrows all expose visible focus. The focused corridor captures show the acid ring without clipping.
5. **Mobile 375px: YES.** The tunnel is not rendered visually at mobile width; the paper Index replaces it with no horizontal overflow.
6. **Reduced motion: YES.** The corridor is removed and the paper Index is shown; animated reveal subtrees remain server-visible and become static.
7. **Performance: MEASURED GATES PASS; continuous 60fps NOT VERIFIED.** Plate position, opacity, camera drift, and tick scale use compositor transforms/MotionValues; only the discrete index enters React state. Production Lighthouse scored performance 100/99, accessibility 100, and CLS 0 on desktop/mobile. The sampled Chromium trace recorded 28 layout-tree recalculations totalling 8.8ms and 47 paints totalling 5.6ms. Continuous 60fps capture on physical iOS hardware remains deferred.
8. **Distinctiveness and isolation: YES.** The receding portal frames, offset plates, sparse HUD, and acid micro-spark read as a NEOSTUDIO archive corridor, not a copied tunnel effect.

## Functional checks

- With five published projects, the desktop route opens the obsidian corridor by default.
- `?view=index` opens the paper Grid/Ledger; `?category=web` returns one project and correctly falls back to the paper Index.
- The polarity toggle switches immediately, writes `neostudio_work_polarity=light|dark`, and the saved value survives reload.
- A JavaScript-disabled request with the light cookie still renders `data-work-polarity="light"` and the paper background, confirming no first-paint polarity flash.
- Scrolling updates one discrete project index. Rapid ArrowRight presses advance from project 1 to project 3.
- ArrowRight/ArrowLeft, ArrowDown/ArrowUp, Home, and End move between projects and keep focus on a real project link.
- Clicking a tick moves to its project; focusing a mounted plate scrolls that project into the active bay.
- A plain corridor-plate click opens the existing split overlay. Escape and browser Back close it, restore the work URL, and return focus to the triggering plate.
- The overlay backdrop dismisses safely without adding an extra sequential-focus stop.
- The 768px overlay now stacks instead of leaving a tall empty media column; the 1440px overlay retains the 58/42 split.
- All Phase 4 controls measured at least 44×44 CSS pixels.
- The 1440px corridor plate sits clear of the 64px sticky header, so the complete top edge of its focus outline remains visible.
- Chromium checks at 375, 768, and 1440px found no horizontal page overflow, console errors, runtime errors, or hydration warnings.
- The production captures contain no Next.js development indicator.

## Gate

`npm run verify` — PASS (TypeScript, ESLint, and Next.js production build).

Independent gatekeeper checks also passed: no raw 6-digit hex in TSX, no service-role access outside `src/lib/server/`, no secret-shaped `NEXT_PUBLIC` values, no `: any`, and every server module declares `server-only`.

Independent art-director re-audit: **UNCONDITIONAL PASS** for the Phase 4 public visual/art-direction. The 768px overlay, all-stop HUD legibility, 1440px focus outline, corridor-overlay scrim, and production evidence were rechecked; no must-fix visual issue remains.

## Deferred

- Native Safari and Firefox rendering/interaction remain **NOT VERIFIED** and are reserved for the final QA phase.
- Exact 60fps frame capture on physical iOS hardware remains **NOT VERIFIED**; production Lighthouse and sampled Chromium trace checks passed.
- Modified/middle-click new-tab launch remains **NOT VERIFIED** in the in-app browser, unchanged from Phase 3.
- An authenticated `/panel` screenshot diff remains **NOT VERIFIED** because the local QA run has no member session; source isolation and the brutalist login pixel comparison are recorded instead.
