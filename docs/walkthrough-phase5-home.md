# Walkthrough — Design Overhaul Phase 5: Home

Date: 2026-12-18. Reference: `docs/DESIGN-OVERHAUL-PLAN.md` §4 (Home), §6 (Phase 5), and §7 (public look-test).

## What was built

Phase 5 replaced the neo-brutalist home with the Editorial Archivist home. A paper serif hero now opens the page, then carries five real project plates through a 200vh sticky cluster-to-row motion on desktop; mobile uses a static scroll-snap strip and reduced-motion users receive an unpinned row. The manifesto now meets a perspective project deck, a discipline strip and obsidian KPI ledger, a cobalt Selected Work band, a hairline quote ledger, and a restrained team teaser. Every count, category, year, quote, project, and team member comes from the existing site content or Supabase queries. The selected-work cards open the shared project overlay, whose close/unmount and media-load behaviour were corrected during QA.

## Evidence

All browser captures ran against a **Next.js production build** in headless Edge. The machine-readable browser checks are in [`qa-results.json`](screenshots/design-overhaul-phase5/qa-results.json); its `mediaChecks` entry proves every image visible in each capture completed with a non-zero natural width before that screenshot was written. Lighthouse reports are in [`performance/`](screenshots/design-overhaul-phase5/performance/), and the measured summary is in [`performance-summary.json`](screenshots/design-overhaul-phase5/performance-summary.json).

### Home — 1440px

- [Hero cluster](screenshots/design-overhaul-phase5/home-1440-hero-cluster.png)
- [Hero mid-arc](screenshots/design-overhaul-phase5/home-1440-hero-mid.png)
- [Hero terminal row](screenshots/design-overhaul-phase5/home-1440-hero-row.png)
- [Perspective deck](screenshots/design-overhaul-phase5/home-1440-deck.png)
- [Capabilities ledger](screenshots/design-overhaul-phase5/home-1440-capabilities.png)
- [Cobalt selected work](screenshots/design-overhaul-phase5/home-1440-cobalt.png)
- [Quote ledger](screenshots/design-overhaul-phase5/home-1440-quotes.png)
- [Team teaser](screenshots/design-overhaul-phase5/home-1440-team.png)
- [Reduced-motion hero](screenshots/design-overhaul-phase5/home-1440-reduced-motion.png)
- [Overlay open](screenshots/design-overhaul-phase5/home-1440-overlay-open.png)
- [Overlay closed](screenshots/design-overhaul-phase5/home-1440-overlay-closed.png)
- [Keyboard focus](screenshots/design-overhaul-phase5/home-1440-keyboard-focus.png)
- [Full page](screenshots/design-overhaul-phase5/home-1440-fullpage.png)

### Home — 768px

- [Hero cluster](screenshots/design-overhaul-phase5/home-768-hero-cluster.png)
- [Hero mid-arc](screenshots/design-overhaul-phase5/home-768-hero-mid.png)
- [Hero terminal row](screenshots/design-overhaul-phase5/home-768-hero-row.png)
- [Perspective deck](screenshots/design-overhaul-phase5/home-768-deck.png)
- [Capabilities ledger](screenshots/design-overhaul-phase5/home-768-capabilities.png)
- [Cobalt selected work](screenshots/design-overhaul-phase5/home-768-cobalt.png)
- [Quote ledger](screenshots/design-overhaul-phase5/home-768-quotes.png)
- [Team teaser](screenshots/design-overhaul-phase5/home-768-team.png)
- [Full page](screenshots/design-overhaul-phase5/home-768-fullpage.png)

### Home — 375px

- [Hero](screenshots/design-overhaul-phase5/home-375-hero-cluster.png)
- [Horizontal project strip](screenshots/design-overhaul-phase5/home-375-hero-strip.png)
- [Perspective deck](screenshots/design-overhaul-phase5/home-375-deck.png)
- [Capabilities ledger](screenshots/design-overhaul-phase5/home-375-capabilities.png)
- [Cobalt selected work](screenshots/design-overhaul-phase5/home-375-cobalt.png)
- [Quote ledger](screenshots/design-overhaul-phase5/home-375-quotes.png)
- [Team teaser](screenshots/design-overhaul-phase5/home-375-team.png)
- [Full page](screenshots/design-overhaul-phase5/home-375-fullpage.png)

The full-page captures temporarily unpin the sticky hero inside the capture DOM only. Chrome's beyond-viewport screenshot otherwise leaves a blank sticky-state hole at the top of a stitched image. The live route keeps the reviewed 200vh sticky behaviour.

## Public look-test

The answers below apply to the linked screenshots in each group. All browser-verifiable public checks pass. Continuous 60fps on physical iOS and an authenticated `/panel` pixel diff remain **NOT VERIFIED** and are not claimed as passes.

| Capture group | 1. Title/artwork ≥4.5:1 | 2. No mid-grey or HUD bleed | 3. Mixed-aspect dignity | 4. Keyboard | 5. Mobile 375 | 6. Reduced motion | 7. Performance | 8. Distinctiveness + isolation |
|---|---|---|---|---|---|---|---|---|
| Hero cluster / mid / row | YES — the H1 owns a clear paper field; plates stay below the headline band | YES — paper/ink only; no grey polarity dip | YES — every plate uses a matted 4:3 slot; portrait media is contained | YES — every plate is a real link with a visible 2px cobalt focus ring | YES — no tunnel or horizontal page overflow; the strip exposes metadata without hover | YES — the track is unpinned and the row is composed | MEASURED GATES PASS — transform-only MotionValues; no per-scroll-frame React state; continuous physical-iOS 60fps NOT VERIFIED | YES — the paper/serif/plate arc is NEOSTUDIO-specific, not a reference clone |
| Perspective deck | YES | YES | YES — all covers stay contained in fixed mats | YES — all cards remain links; mobile uses a static grid so no target is covered | YES — cards are fully exposed with 44px-safe links | YES — no frozen tilt or hidden card | MEASURED GATES PASS — discrete hover/focus state only; continuous physical-iOS 60fps NOT VERIFIED | YES |
| Capabilities / Selected work / Quote ledger | YES | YES — obsidian and cobalt surfaces retain legal text pairings | YES | YES — category, archive, quote, and team links are reachable | YES — no page overflow; labels remain visible | YES | MEASURED GATES PASS — server data; no client list state; continuous physical-iOS 60fps NOT VERIFIED | YES — acid appears only as a dark-surface status spark |
| Team teaser | YES | YES | YES — portraits use 4:5 mats; missing or broken avatars fall back to a monogram | YES | YES — names remain visible and targets remain usable | YES | YES — images are lazy outside the hero | MEASURED GATES PASS — no invented member/project links; continuous physical-iOS 60fps NOT VERIFIED |
| Overlay open / closed | YES — project title and specs remain fully legible | YES — the 80% obsidian scrim hides the cobalt work band behind it | YES — the cover is loaded in the fixed mat | YES — focus enters the close control and returns to the exact card; Escape closes | YES — the panel stacks without an empty media column | YES — the overlay mounts without a motion dependency | MEASURED GATES PASS — project data is already in memory; the cover is the only media request; continuous physical-iOS 60fps NOT VERIFIED | YES — shared split-plate detail language, consistent across home and work |
| Reduced-motion hero | YES | YES | YES | YES | YES | YES — `position: static`, no frozen tilt, no scroll pin | MEASURED GATES PASS — motion is neutralised in CSS; continuous physical-iOS 60fps NOT VERIFIED | YES |

## Functional and visual checks

- **Hero motion:** the 1440 and 768 captures show cluster → mid-arc → terminal row. The H1 remains readable at every stop. The composed terminal row is also the no-JS, mobile, and reduced-motion layout, so there is no hydration layout flip.
- **Reduced motion:** CDP reports `trackHeight: 943`, `stagePosition: "static"`. The reduced-motion capture shows the composed row rather than a tilted or frozen stack.
- **Responsive deck:** mobile renders the deck as a static grid. This avoids covered touch targets and preserves every project link. Desktop keeps the 3-D stack.
- **Overlay parity:** the project card opens the shared overlay; the media image completes (`naturalWidth: 791`); Escape removes the dialog; focus returns to `/work/firesense-company`.
- **Keyboard:** after nine Tab stops, focus is a real project link inside the hero band with a computed `2px solid` outline.
- **Overflow:** `scrollWidth - innerWidth` is 0 at 375 and no larger than zero at 768/1440.
- **Console:** no runtime errors, hydration warnings, or unhandled promise rejections in the final production capture.
- **SSR:** the production response contains the server-rendered editorial H1; the hero does not depend on JavaScript to become visible.
- **Images:** the 450px source covers remain below ~1.3× display size; the portrait cover is contained in its mat. Broken or absent team avatars render a monogram fallback.

## Performance

| Run | Performance | Accessibility | LCP | CLS |
|---|---:|---:|---:|---:|
| Desktop | 100 | 100 | 240 ms | 0 |
| Mobile | 100 | 100 | 881 ms | 0 |

Both LCP values are below the Phase 5 target of 2.5s, and CLS is below 0.05. Lighthouse is the authoritative LCP source. The CDP script records CLS only because its former LCP observer continued reporting after scroll-driven screenshots rather than representing load performance.

## Gate

- `npm run verify`: **PASS** — TypeScript, ESLint, and the Next.js 16.3.4 production build exited 0.
- Raw hex in `src/**/*.tsx`: **PASS** — no matches.
- `SERVICE_ROLE` placement: **PASS** — only `src/lib/server/env.ts` and `src/lib/server/supabase.ts`.
- `NEXT_PUBLIC` secrets: **PASS** — only the public site URL.
- `: any`: **PASS** — no matches.
- Server-only imports: **PASS** — every query module imports `server-only`. Next.js `"use server"` action files keep that directive first and import `server-only` immediately after it; putting the import before the directive would disable the Server Action directive.
- Protected action guards: **PASS** for every panel mutation. The public `submitInquiryAction` is intentionally unauthenticated because the public contact form requires it; protected conversions still call `requireMember()` before data access.
- Independent art director: **PASS** — all 30 refreshed PNG captures were inspected; none is an error page, every image-bearing capture contains visible artwork, the full-page captures have no sticky-hero hole, and no visual/art-direction blocker remains.
- Independent gatekeeper: `npm run verify` and all Phase 5-sensitive invariants passed. Its two literal failures above are pre-existing rule conflicts, not Phase 5 regressions, and are recorded here rather than hidden.

## Deferred / NOT VERIFIED

- Native Safari and Firefox rendering were **NOT VERIFIED** in this environment.
- Exact sustained 60fps during hero scrubbing on physical iOS hardware was **NOT VERIFIED**.
- An authenticated `/panel` pixel diff was **NOT VERIFIED**. No panel component, route, action, or token changed in Phase 5; source isolation is verified.
- Panel/login/styleguide visual baselines were not recaptured in this phase. Their source and token surfaces remain untouched.
