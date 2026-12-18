# Implementation Plan — Design Overhaul Phase 6 (Team + Contact)

Date: 2026-12-18. Reference: `docs/DESIGN-OVERHAUL-PLAN.md` §4 and §6 Phase 6; `docs/05-FEATURES.md` A4/A5.

## Scope

Replace the brutalist `/team` and `/contact` routes with the Editorial Archivist system. Reuse the real public-team query and the existing inquiry action. Do not add schema fields or a visual-only inquiry type.

## Design direction

- **Team:** paper serif opening, asymmetric roster intro, 1/2/3-column 4:5 portrait grid, mono skills, safe social links, obsidian three-row Process Ledger, cobalt CTA.
- **Contact:** 45/55 desktop split — editorial studio copy left, underline form right; stack at mobile. Budget choices are native radio pills. Errors use the flare token; success replaces the form.
- **Data:** member names, headlines, bios, skills, avatars, and socials remain query-backed. Process copy is static editorial content because no process key exists.

## Files

### Create

- `src/components/editorial/TeamGrid.tsx` — real roster, portrait fallback, safe social links, empty state.
- `src/components/editorial/ProcessLedger.tsx` — semantic three-row editorial ledger.
- `src/components/editorial/EditorialContactForm.tsx` — client form using `submitInquiryAction`, honeypot, timing token, pending/error/success states.
- `scripts/capture-phase6.mjs` — production-browser route and interaction QA.
- `docs/walkthrough-phase6-team-contact.md` — evidence after verification.

### Modify

- `src/app/(public)/team/page.tsx` — editorial roster, process ledger, and CTA.
- `src/app/(public)/contact/page.tsx` — editorial studio details and full form.
- `src/lib/server/memberProfiles.ts` — project only `members(display_name)` while keeping the active-member filter.
- `eslint.config.mjs` — ban brutalist imports in migrated team/contact routes.
- `docs/PROGRESS.md`, `docs/DESIGN-OVERHAUL-PLAN.md` — phase status.

### Delete

- `src/app/(public)/contact/ContactForm.tsx` — replaced by the editorial form; avoid two divergent public implementations.

## Deliberate omissions

- No inquiry `type` field: A5 and the persisted `inquiries` schema have no such field. A UI-only value would be discarded.
- No schema, panel, inquiry-action, or database change.

## Done when

- `/team` renders the real public roster server-side with clean missing/broken-avatar monograms and no invented linked projects.
- Social links accept only `http(s)` and `mailto`, use `noopener noreferrer`, and remain keyboard reachable.
- `/contact` keeps name, email, company, optional budget, and message fields; reuses the exact action, honeypot, and 2.5-second timing check.
- A valid submission replaces the form with a status confirmation. A rejected submission keeps the form and its values, announces one inline error, and creates no inquiry row.
- Desktop uses the planned 45/55 split; 375/768/1440 have no overflow or covered targets.
- Every interactive target is at least 44px with an unclipped 2px focus ring.
- Team/contact contain no brutalist primitive imports or classes.
- Production-browser evidence exists at 375/768/1440; `npm run verify` and the repository invariants pass.
- The walkthrough records the exact query/action behavior and every `NOT VERIFIED` limitation.

## Verification result

PASS — `npm run verify` exit 0, independent `gatekeeper` GATE PASS, independent `art-director` PASS. Evidence in `docs/walkthrough-phase6-team-contact.md` and `docs/screenshots/design-overhaul-phase6/`.
