# 06 — Build Plan

Thirteen phases, in order. Each runs through the `build-phase` workflow: PLANNING → EXECUTION → VERIFICATION → commit.

**Do not reorder.** Later phases assume earlier ones exist. If a phase is genuinely blocked, mark it `BLOCKED` in `docs/PROGRESS.md` with the reason and continue to the next independent phase.

Phases marked **VQA** must pass the `visual-qa` workflow before they close.

---

## Phase 0 — Preflight
**Lead:** main thread.

- Run `node scripts/preflight.mjs`. This is how you verify the environment — it checks all six variables, all eleven tables, both storage buckets, and whether the service role key is accidentally the anon key. It prints no secret values, deliberately. Its exit code is the source of truth.
- If it exits non-zero, show the user the FAIL lines verbatim and stop. Do not ask the user to paste `.env.local` into the chat.
- Confirm `.agents/rules/` contains five files and `.agents/agents/` contains five. If Antigravity is not loading them, check you opened the repository root as the workspace.
- Create `docs/PROGRESS.md` from the template at the end of this file.

**Done when:** preflight exits 0 and `PROGRESS.md` exists.

---

## Phase 1 — Scaffold
**Lead:** main thread.

- `npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"` into the current directory, preserving `.agents/`, `docs/`, `supabase/`, `scripts/`, `AGENTS.md`.
- Install `@supabase/supabase-js jose bcryptjs zod framer-motion lucide-react server-only` and `-D @types/bcryptjs`.
- Fonts via `next/font/google`: Archivo Black, Space Grotesk, JetBrains Mono, as CSS variables on `<html>`.
- Scripts: `"typecheck": "tsc --noEmit"`, `"verify": "npm run typecheck && npm run lint && npm run build"`.
- `src/lib/server/env.ts` — zod-parsed environment that throws at import naming the missing variable, so a bad deploy fails at boot rather than at 2am.

**Done when:** `npm run verify` exits 0 and `npm run dev` serves a page in all three fonts.

---

## Phase 2 — Design system **VQA**
**Lead:** `surface-smith`.

- Tokens from `02-DESIGN-TOKENS.md` into `src/app/globals.css`, exactly as written.
- `src/lib/shared/palette.ts` with `SURFACES` and `SurfaceKey`.
- Global reduced-motion block.
- All primitives and all motifs listed in `02-DESIGN-TOKENS.md`.
- `/styleguide` rendering every token, every primitive in every variant, and every surface pairing with its computed contrast ratio. `noindex`.

**Done when:** `/styleguide` renders everything; `grep -rn "#[0-9a-fA-F]\{6\}" src --include=*.tsx` returns nothing; Modal traps focus and restores it; visual QA passes on `/styleguide`.

This phase is the foundation of the whole look. If `/styleguide` is wrong, every page after it is wrong. Do not rush it.

---

## Phase 3 — Data layer
**Lead:** `schema-keeper`.

`database.types.ts`, the service-role client with `import "server-only"`, storage helpers with MIME and extension and size validation, one query module per table with narrow selects, and `schemas.ts` with a zod schema per mutation.

**Done when:** every module typechecks; no component imports `supabase.ts`; `grep -rn "SERVICE_ROLE" src` hits only `src/lib/server/`.

---

## Phase 4 — Auth
**Lead:** `auth-warden`.

All of `04-AUTH-SPEC.md`: code generation, bcrypt, login route with rate limiting and constant-shape failures, `jose` sessions, `requireMember()` / `requireAdmin()` with live row re-read, middleware, logout, bootstrap endpoint, `scripts/bootstrap.mjs`, login page.

**Done when:** bootstrap issues a working code then returns 410; a valid code logs in; invalid, unknown and deactivated all fail identically; six rapid failures return 429; a member deactivated mid-session is rejected on their next request; no code plaintext anywhere in logs or `audit_log`.

---

## Phase 5 — Panel shell and clients **VQA**
**Lead:** `surface-smith`, with `auth-warden` reviewing every guard.

Panel shell, dashboard, clients list and CRUD.

**Done when:** every panel page and action calls `requireMember()`; admin nav is hidden **and** server-guarded; clients CRUD round-trips; hard delete requires typed confirmation.

---

## Phase 6 — Client vault **VQA**
**Lead:** `surface-smith`.

Stream, composer, attachments with signed URLs minted on click, pinning, edit and soft delete with tombstones, 4-second polling paused on hidden tabs, optimistic send with reconciliation and retry.

**Done when:** two browsers see each other within ~4s; polling stops on a hidden tab; a 30MB upload is rejected server-side; a signed URL 404s after 60s; a deleted message renders a tombstone.

---

## Phase 7 — Members and admin **VQA**
**Lead:** `auth-warden`.

Member list, generate, regenerate, deactivate, promote, demote, one-time reveal modal, audit entries.

**Done when:** a generated code logs in; regeneration kills the old one immediately; the reveal modal cannot be reopened; demoting the last admin surfaces the database trigger's error clearly.

---

## Phase 8 — Portfolio admin **VQA**
**Lead:** `surface-smith`.

Project table with drag-reorder, editor with markdown preview, media manager with **required** alt text, publish toggle with authenticated preview, site content editor.

**Done when:** a published project appears on `/work` and an unpublished one does not; reordering persists; an image cannot be saved without alt text; content edits appear after revalidation.

---

## Phase 9 — Public site **VQA**
**Lead:** `surface-smith`. Fan out: home, work index plus case study, and team plus contact can run as three parallel agents — they share only the design system.

All of section A in `05-FEATURES.md`, composed per `01-ART-DIRECTION.md` §3.

**Done when:** every page renders real Supabase data; filters are URL state surviving the back button; markdown is sanitised; unpublished slugs 404; the sitemap lists only published projects; visual QA passes at all three widths on every route.

This is the phase the whole project is judged on. Budget time for two or three visual QA cycles — the first pass will not clear the look test, and that is expected.

---

## Phase 10 — Motion and polish **VQA**
**Lead:** `surface-smith`.

Clip-path scroll reveals, marquees, cursor blob, page transitions, lightbox, duotone image treatment, grain overlays, skeletons matching final layout, empty and error states everywhere.

**Done when:** reduced motion disables everything including JS marquees; nothing exceeds 500ms on interaction; no layout shift from font loading.

---

## Phase 11 — Audit and fix **VQA**
**Lead:** `art-director` and the `a11y-audit` skill report; `surface-smith` fixes.

Full accessibility audit plus a final look test on every route. Fix every Critical, Major and Rebuild. Log Minor findings without fixing unless trivial.

**Done when:** zero Critical, Major or Rebuild findings; every image has alt or `aria-hidden`; every field has a programmatic label; tab order is logical everywhere; every interactive element meets 44×44.

---

## Phase 12 — Seed and ship
**Lead:** main thread.

- `scripts/seed.mjs` — one team, three sample projects with media, two clients with vault messages, every `site_content` key. Idempotent.
- README with setup, env, bootstrap, deploy, architecture, and the two documented upgrade paths.
- Run the `ship-check` workflow in full, recording each result.

**Done when:** a clean clone plus the documented steps produces a running site, and every ship check has a recorded result or an explained `NOT VERIFIED`.

---

## PROGRESS.md template

```markdown
# Build progress

| Phase | Status | Started | Finished | Notes |
|---|---|---|---|---|
| 0 Preflight | TODO | | | |
| 1 Scaffold | TODO | | | |
| 2 Design system | TODO | | | |
| 3 Data layer | TODO | | | |
| 4 Auth | TODO | | | |
| 5 Panel + clients | TODO | | | |
| 6 Client vault | TODO | | | |
| 7 Members & admin | TODO | | | |
| 8 Portfolio admin | TODO | | | |
| 9 Public site | TODO | | | |
| 10 Motion & polish | TODO | | | |
| 11 Audit & fix | TODO | | | |
| 12 Seed & ship | TODO | | | |

## Decisions taken
<!-- what the specs left open, what you chose, and why -->

## Open questions for the user

## Deferred / out of scope

## Minor findings, unfixed
```
