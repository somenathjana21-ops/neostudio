# NEOSTUDIO

Portfolio and client workspace for a freelance collective. Next.js, Supabase, Vercel.

Loud on the outside — neo-brutalist, acid colour, oversized type. Quiet and fast on the inside.

## Two halves

**Public** — landing page, project index, case studies, team, contact. Every word and image is editable from the panel; nothing is hardcoded copy.

**Panel** (`/panel`) — team members sign in with a personal code and manage clients, keep a per-client vault of notes and files, edit portfolio content, inspect inquiries, and (admins) issue access codes.

## Getting started

New to this repo? Read **`START-HERE.md`**. It covers Supabase setup, environment variables, Antigravity configuration, and how to launch the build.

```bash
# 1. Clone & environment
cp .env.example .env.local     # fill in every value (see Environment section below)

# 2. Install dependencies
npm install

# 3. Verify environment and database connection
node scripts/preflight.mjs

# 4. Start local development server
npm run dev

# 5. Bootstrap the founding admin (in a second terminal while dev is running)
node scripts/bootstrap.mjs     # prints the one-time admin code to console

# 6. Seed initial showcase projects, media, clients, and content
node scripts/seed.mjs          # idempotent sample dataset
```

## Environment Variables

All six variables must be present in `.env.local` locally and in Vercel for Production, Preview, and Development:

| Variable | Scope | Description |
|---|---|---|
| `SUPABASE_URL` | Server | Supabase project URL (`https://<ref>.supabase.co`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server | Service role secret key (bypasses RLS) |
| `SESSION_SECRET` | Server | ≥ 32 characters, used to sign `jose` JWT cookies (`openssl rand -base64 32`) |
| `IP_HASH_PEPPER` | Server | ≥ 32 characters, peppers IP hashes in `login_attempts` |
| `BOOTSTRAP_SECRET` | Server | ≥ 32 characters, protects `POST /api/bootstrap` |
| `NEXT_PUBLIC_SITE_URL` | Public / Client | Canonical URL (`http://localhost:3000` or production domain) |

> Only `NEXT_PUBLIC_SITE_URL` is public. No secrets or Supabase keys ever carry the `NEXT_PUBLIC_` prefix.

## Stack

Next.js App Router · TypeScript · Tailwind v4 · Supabase Postgres + Storage · `jose` sessions · `bcryptjs` · framer-motion · Vercel.

No UI library, no ORM, no state manager, no auth library. That is deliberate — see `.agents/rules/00-core.md`.

## Architecture in one paragraph

Everything is a Server Component until it needs state. The browser never talks to Supabase: there is no anon key in the client bundle, and all reads and writes go through `src/lib/server/` using the service role after an explicit authorisation check. Row-level security is enabled on every table with zero policies, so a leaked project URL exposes nothing. Authentication is a bearer code — hashed with bcrypt, looked up by an indexed public prefix, carried in a signed httpOnly cookie, and re-validated against the live member row on every request so revocation is immediate.

## Commands

```bash
npm run dev               # development server (Next.js)
npm run build             # production build
npm run verify            # typecheck + lint + build — the verification gate
node scripts/preflight.mjs # env + database check, prints no secrets
node scripts/bootstrap.mjs # runs initial collective setup via /api/bootstrap
node scripts/seed.mjs      # seeds projects, media, clients, and site content
```

## Deploy Guide

### 1. Supabase Setup
1. Create a Supabase project in the region nearest your team.
2. In Supabase **SQL Editor**, run:
   - `supabase/migrations/0001_init.sql` (creates the 11 core tables, triggers, and indexes).
   - `supabase/migrations/0002_storage.sql` (configures `portfolio` public bucket and `client-vault` private bucket).
3. Under **Project Settings → API**:
   - Copy **Project URL** into `SUPABASE_URL`.
   - Copy **service_role key** (secret) into `SUPABASE_SERVICE_ROLE_KEY`.
4. Run `node scripts/preflight.mjs` locally to verify tables, buckets, and permissions.

### 2. Vercel Deployment
1. Import the repository into Vercel (Framework preset: Next.js).
2. Add all six environment variables under **Project Settings → Environment Variables**:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `SESSION_SECRET`
   - `IP_HASH_PEPPER`
   - `BOOTSTRAP_SECRET`
   - `NEXT_PUBLIC_SITE_URL` (set to your production domain, e.g. `https://neostudio.dev`)
3. Trigger the initial build and deploy.

### 3. Production Bootstrap & Seeding
1. Once deployed, run the one-time bootstrap against your production endpoint:
   ```bash
   curl -X POST "https://<your-domain>/api/bootstrap" \
     -H "Content-Type: application/json" \
     -H "x-bootstrap-secret: <your-BOOTSTRAP_SECRET>"
   ```
   Save the returned admin access code immediately in a secure password manager.
2. Run `node scripts/seed.mjs` (pointing to your production Supabase database via `.env.local` or direct execution) to seed initial projects and content.

### 4. Post-Deploy Checklist
- `/` and `/work` load with real data and responsive imagery
- `/login` accepts the admin bearer code and sets the secure session cookie
- `/panel` dashboard loads with client metrics and quick links
- `/panel/portfolio` allows publishing, editing, and media uploads with alt text
- Client vault file upload produces a private signed URL expiring in 60 seconds
- `/sitemap.xml` lists published projects and core pages
- `/styleguide` returns `X-Robots-Tag: noindex`

## Built with Antigravity

Rules live in `.agents/rules/` (five files, each under the 12,000-character cap). Workflows in `.agents/workflows/`. Five custom agents in `.agents/agents/`, of which two — `art-director` and `gatekeeper` — have no write access and only report.

The `art-director` agent drives the browser, screenshots each page at three widths, and scores it against the look test in `docs/01-ART-DIRECTION.md` §7. That loop is the reason this project is built here: a typecheck cannot tell you a page is boring.

## Documented Upgrade Paths

Two things were deliberately not built. Both are fine as they are; both have a known next step if the team outgrows them.

**Realtime.** The client vault polls every 4 seconds while the tab is visible rather than using Supabase Realtime, because Realtime needs a browser-side Supabase client and this auth model has none. To upgrade: mint a custom JWT signed with the project's JWT secret carrying a `member_id` claim, add RLS policies keyed on that claim, and subscribe from the browser. That is a real architectural change, not a swap — it moves authorisation from application code into policies and both must then be kept correct.

**Stronger auth.** Codes are bearer credentials with no self-serve recovery, and a shared code is indistinguishable from a legitimate login. `docs/03-AUTH-SPEC.md` §1 has the threat model. If the collective grows past a dozen people, or starts holding client material that would matter if it leaked, add email plus a second factor — don't patch the code model.

## Security notes for whoever maintains this

- `SUPABASE_SERVICE_ROLE_KEY` bypasses RLS. It lives in `.env.local` and Vercel's encrypted variables, nowhere else. If it leaks, rotate it in Supabase Settings → API and redeploy.
- Access codes are shown once at generation and are unrecoverable. Losing the last admin code means deleting the `teams` row to re-open bootstrap.
- Rotating `SESSION_SECRET` logs everyone out. That is the right response to a suspected session leak.
- Never add a teammate by inserting a row directly — the code must be generated and hashed by the app.
- On the Supabase free tier there are effectively no backups, and storage objects aren't covered by database backups regardless of plan. If the vault holds anything the team would miss, arrange backups deliberately.
