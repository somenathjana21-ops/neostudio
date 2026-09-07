# Workflow: Visual QA

Run after any phase that produced UI. This is what keeps the site from drifting into a generic template.

## 1. Prepare

```bash
npm run dev
```

Confirm the server is up before opening the browser. If a route 500s, that is a bug to fix before auditing — do not audit an error page.

## 2. Capture

Delegate to `art-director`. For each route in scope, screenshot at **1440**, **768** and **375**. Also capture `/styleguide` first — a token-level problem there is the same problem on every page, so finding it once saves a full cycle.

## 3. Judge

For every screenshot, `art-director` answers the eight look-test questions from `@/docs/01-ART-DIRECTION.md` §7 with a one-line justification each, tied to what is actually visible in the image.

The bar: six of eight yes, and questions 1, 2 and 8 always yes.

## 4. Check the mechanics

While the browser is open:

- Console errors and hydration warnings
- Tab through the page — focus visible at every stop, order logical
- Modals trap focus, Esc closes, focus returns to the trigger
- Toggle OS reduced motion — confirm marquees go static and reveals stop
- No horizontal scroll at 375

## 5. Fix

`art-director` reports; `surface-smith` fixes. Never let the auditing agent apply its own fixes — it grades its own work generously.

- **Rebuild** findings: delete the section and rebuild from the art direction spec. Do not adjust it.
- **Major**: fix before the phase can close.
- **Minor**: fix if trivial, otherwise log in `docs/PROGRESS.md`.

## 6. Re-audit

Screenshot again after fixes. Repeat until zero Rebuild and zero Major remain. Attach the final screenshots to `walkthrough.md`.
