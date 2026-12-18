# Walkthrough — Design Overhaul Phase 3: ProjectOverlay

## What was built

The public work index now opens a project in an instant editorial split overlay. Plain left-click keeps the visitor on `/work`, adds one history entry, traps focus, and returns focus to the exact project link on close. Browser Back, Escape, and the close control all dismiss it. Next-piece advances without adding history. Modified clicks keep normal link behaviour, and the full case-study route remains the canonical SSR fallback.

## Screenshots

### Work index

- [375px — work index](screenshots/design-overhaul-phase3/work-index-375.png)
- [768px — work index](screenshots/design-overhaul-phase3/work-index-768.png)
- [1440px — work index](screenshots/design-overhaul-phase3/work-index-1440.png)

### Project overlay

- [375px — project overlay](screenshots/design-overhaul-phase3/project-overlay-375.png)
- [768px — project overlay](screenshots/design-overhaul-phase3/project-overlay-768.png)
- [1440px — project overlay](screenshots/design-overhaul-phase3/project-overlay-1440.png)

## Look test — public replacement (§7 of the design overhaul plan)

1. **Title-over-artwork contrast: YES.** The overlay panel uses paper/ink at AA contrast; the obsidian scrim hides the index behind it.
2. **No mid-grey dips: YES.** The scrim is obsidian at 80% opacity and the panel has no translucent text surfaces.
3. **Mixed-aspect dignity: YES.** Covers use the stored dimensions and the contained media strategy; the portrait/low-resolution assets are not force-cropped.
4. **Keyboard operation: YES.** Focus enters the close button, Shift+Tab and Tab wrap within the dialog, Escape closes, and focus returns to the triggering project link.
5. **Mobile 375px: YES.** The overlay stacks the image and details, fills the safe viewport without horizontal overflow, and keeps controls at 44px minimum.
6. **Reduced motion: YES.** The overlay uses Framer Motion's reduced-motion branch and removes its scale transition when motion is reduced.
7. **Performance: YES.** Opening the overlay made no document, XHR, or fetch request; only the already-loaded project data was rendered.
8. **Distinctiveness and isolation: YES.** The split matted plate and hairline spec sheet read as NEOSTUDIO editorial work. No private surface or shared primitive changed.

## Functional checks

- Plain left-click opens the overlay instantly and changes the URL to the project slug.
- Browser Back closes the overlay, restores `/work`, and returns focus to the exact triggering link.
- Next-piece changes the project and URL without increasing `history.length`.
- Escape and the close control dismiss the overlay.
- Focus trap wraps between the close control and the final overlay action.
- “Read full case study” loads the SSR case-study route and replaces the overlay history entry; Back returns to the index.
- Modified/middle clicks do not open the overlay. A new-tab launch was not reproducible in the in-app browser, so that browser-level result is **NOT VERIFIED**.
- Console and runtime error checks: no errors at 375, 768, or 1440px.

## Gate

`npm run verify` — PASS (TypeScript, ESLint, and Next.js production build).

## Deferred

- Native Safari and Firefox interaction checks remain for the final QA phase.
- The work corridor and polarity toggle are Phase 4; this phase only upgrades the existing paper index and ledger.
