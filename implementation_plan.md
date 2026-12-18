# Implementation Plan — Design Overhaul Phase 4 (PortalCorridor + polarity)

## Scope

Add the desktop `/work` Portal-Frame Z-Depth Corridor and the instant polarity control described in `docs/DESIGN-OVERHAUL-PLAN.md` §6 Phase 4. Mobile, reduced-motion, and archives with fewer than five projects keep the paper Index/Ledger.

## Files

### Create

- `src/components/editorial/WorkExperience.tsx`
  - Client boundary for the `/work` surface: initial server polarity, instant polarity switch, cookie persistence, and mobile/reduced-motion view resolution.
- `src/components/editorial/WorkModeHeader.tsx`
  - Corridor/Index mode links, Index Grid/Ledger links, and the sun polarity toggle.
- `src/components/editorial/PortalCorridor.tsx`
  - Sticky 100svh stage, CSS 3-D portal frames, sliding project window, discrete scroll index, HUD, tick rail, keyboard controls, and accessible announcements.

### Modify

- `src/app/(public)/work/page.tsx`
  - Read the mode/polarity URL and cookie state; mount the corridor with a server-rendered Index fallback; preserve filters and the existing overlay host.
- `src/components/editorial/WorkIndexView.tsx`
  - Consume the live polarity for media/focus treatment while keeping both grid and ledger links real.
- `src/components/editorial/ProjectLinkCard.tsx`
  - Accept the focus callback needed to bring a corridor bay into view.
- `src/components/editorial/MediaPlate.tsx`
  - Support the runtime `/work` surface tokens without hard-coding polarity.
- `src/components/editorial/ProjectDot.tsx`
  - Swap accent/focus colours when the `/work` polarity changes.
- `src/components/editorial/Reveal.tsx`
  - Keep animated content visible in the server render and static under reduced motion.
- `src/components/editorial/ProjectOverlayHost.tsx`
  - Keep overlay focus cobalt on paper and make the backdrop dismiss safely without adding a focus trap stop.
- `src/app/globals.css`
  - Add only the editorial `/work` runtime variables and responsive fallback rules required by the corridor.

## Done when

- Desktop with five or more projects opens the corridor by default in obsidian mode.
- The corridor uses a sticky 100svh stage and a portal-frame composition with project plates moving through Z.
- Scroll updates only a discrete project index; React state does not update per scroll frame.
- The DOM mounts a sliding window around the active project and keeps real project links in archive order.
- Browser Back, Escape, and close still dismiss the project overlay from corridor plates.
- The HUD and tick rail expose the current project and support mouse, keyboard, and focus-driven navigation.
- Arrow keys, Home, and End move between projects; focus never leaves the corridor while navigating it.
- Polarity toggles instantly, persists in `neostudio_work_polarity`, and has no flash after reload.
- Mobile, reduced-motion, and fewer-than-five-project archives render the paper Index/Ledger without the corridor.
- The corridor has no horizontal page overflow and no console/runtime errors.
- `npm run verify` exits 0.
- Browser QA artifacts are captured for 375, 768, and 1440px in both polarities.

## Verification result

- `npm run verify` — PASS.
- Gatekeeper invariants — PASS.
- Production Chromium QA — PASS: all five corridor stops in both polarities, keyboard focus evidence, overlay Escape/Back/focus return, no horizontal overflow, no development indicator, and no console/runtime errors.
- Lighthouse 13.9.0 — desktop performance/accessibility 100; mobile performance 99/accessibility 100; CLS 0.
- Artifacts and look test: `docs/walkthrough-phase4-portal-corridor.md` and `docs/screenshots/design-overhaul-phase4/`.
- Independent art-director final verdict: **UNCONDITIONAL PASS** for the Phase 4 public visual/art-direction; no remaining must-fix visual issue.
- Deferred honestly: native Safari/Firefox, physical-device 60fps capture, modified-click launch, and an authenticated `/panel` image diff.
