# NEOSTUDIO

Portfolio and client workspace for a freelance collective. Next.js, Supabase, Vercel.

Loud on the outside — neo-brutalist, acid colour, oversized type. Quiet and fast on the inside.

## Two halves

**Public** — landing page, project index, case studies, team, contact. Every word and image is editable from the panel; nothing is hardcoded copy.

**Panel** (`/panel`) — team members sign in with a personal code and manage clients, keep a per-client vault of notes and files, edit portfolio content, and (admins) issue access codes.

## Getting started

New to this repo? Read **`START-HERE.md`**. It covers Supabase setup, environment variables, Antigravity configuration, and how to launch the build.

```bash
cp .env.example .env.local     # fill in every value
npm install
npm run dev
node scripts/bootstrap.mjs     # prints the first admin code, once
```

## Stack

Next.js App Router · TypeScript · Tailwind v4 · Supabase Postgres + Storage · `jose` sessions · `bcryptjs` · framer-motion · Vercel.

No UI library, no ORM, no state manager, no auth library. That is deliberate — see `.agents/rules/00-core.md`.

## Architecture in one paragraph

Everything is a Server Component until it needs state. The browser never talks to Supabase: there is no anon key in the client bundle, and all reads and writes go through `src/lib/server/` using the service role after an explicit authorisation check. Row-level security is enabled on every table with zero policies, so a leaked project URL exposes nothing. Authentication is a bearer code — hashed with bcrypt, looked up by an indexed public prefix, carried in a signed httpOnly cookie, and re-validated against the live member row on every request so revocation is immediate.

## Commands

```bash
npm run dev         # development
npm run verify      # typecheck + lint + build — the gate
node scripts/preflight.mjs   # env + database check, prints no secrets
```

## Built with Antigravity

Rules live in `.agents/rules/` (five files, each under the 12,000-character cap). Workflows in `.agents/workflows/`. Five custom agents in `.agents/agents/`, of which two — `art-director` and `gatekeeper` — have no write access and only report.

The `art-director` agent drives the browser, screenshots each page at three widths, and scores it against the look test in `docs/01-ART-DIRECTION.md` §7. That loop is the reason this project is built here: a typecheck cannot tell you a page is boring.

## Documented upgrade paths

Two things were deliberately not built. Both are fine as they are; both have a known next step if the team outgrows them.

**Realtime.** The client vault polls every 4 seconds while the tab is visible rather than using Supabase Realtime, because Realtime needs a browser-side Supabase client and this auth model has none. To upgrade: mint a custom JWT signed with the project's JWT secret carrying a `member_id` claim, add RLS policies keyed on that claim, and subscribe from the browser. That is a real architectural change, not a swap — it moves authorisation from application code into policies and both must then be kept correct.

**Stronger auth.** Codes are bearer credentials with no self-serve recovery, and a shared code is indistinguishable from a legitimate login. `docs/03-AUTH-SPEC.md` §1 has the threat model. If the collective grows past a dozen people, or starts holding client material that would matter if it leaked, add email plus a second factor — don't patch the code model.

## Security notes for whoever maintains this

- `SUPABASE_SERVICE_ROLE_KEY` bypasses RLS. It lives in `.env.local` and Vercel's encrypted variables, nowhere else. If it leaks, rotate it in Supabase Settings → API and redeploy.
- Access codes are shown once at generation and are unrecoverable. Losing the last admin code means deleting the `teams` row to re-open bootstrap.
- Rotating `SESSION_SECRET` logs everyone out. That is the right response to a suspected session leak.
- Never add a teammate by inserting a row directly — the code must be generated and hashed by the app.
- On the Supabase free tier there are effectively no backups, and storage objects aren't covered by database backups regardless of plan. If the vault holds anything the team would miss, arrange backups deliberately.
