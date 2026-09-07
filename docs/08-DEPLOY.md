# 07 — Deploy

`scribe` keeps this file true to what was actually built. If a step here doesn't match the code, the code is right and this file gets corrected.

## Supabase

1. Create the project. Pick the region nearest your team.
2. SQL Editor → run `supabase/migrations/0001_init.sql`, then `0002_storage.sql`.
3. Verify: `members`, `clients`, `client_messages`, `projects`, `project_media`, `site_content`, `inquiries`, `audit_log`, `login_attempts` all exist. Storage shows `portfolio` (public) and `client-vault` (private).
4. Settings → API: copy the project URL and the **service_role** key.

The service role key bypasses RLS entirely. It belongs in `.env.local` and in Vercel's encrypted environment variables, nowhere else. If it is ever pasted into a client component, a screenshot, or a git commit, rotate it immediately in Settings → API.

## Local

```bash
cp .env.example .env.local
openssl rand -base64 32    # once per secret
npm install
npm run dev
node scripts/bootstrap.mjs   # prints the first admin code, once
```

Save the admin code to a password manager before closing the terminal. It cannot be recovered. If lost before a second admin exists, delete the row in `teams` to re-open the bootstrap endpoint, then re-run.

## Vercel

1. Import the GitHub repo. Framework preset: Next.js. Defaults are correct.
2. Environment variables — add all six to **Production, Preview and Development**:

```
SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY
SESSION_SECRET
IP_HASH_PEPPER
BOOTSTRAP_SECRET
NEXT_PUBLIC_SITE_URL
```

Only `NEXT_PUBLIC_SITE_URL` is public, and it holds a URL. If you find yourself adding a `NEXT_PUBLIC_` variable that holds a secret, stop — the architecture doesn't need one.

3. Deploy. Then run bootstrap once against production, with `BOOTSTRAP_SECRET` in the header, if you want a separate production admin.

Preview deployments share the same Supabase project unless you create a second one. Two consequences worth knowing: a preview branch writes to production data, and a preview URL is a real login surface. For a small team this is usually acceptable; if it isn't, create a separate Supabase project and scope the preview environment variables to it.

## Domain

Add it in Vercel → Settings → Domains, point the DNS as instructed, then update `NEXT_PUBLIC_SITE_URL` and redeploy so canonical URLs, OG tags and the sitemap are correct.

## After deploy

- `/` and `/work` load with real data
- `/login` accepts the admin code
- An upload to a client vault succeeds and its signed URL expires
- `/sitemap.xml` lists published projects only
- `/styleguide` returns `noindex`
- Lighthouse accessibility ≥ 95 on `/` and `/work`

## Operations

**Backups.** Supabase's automatic backups depend on your plan; on the free tier there are effectively none. If the client vault holds anything the team would miss, either upgrade or schedule a `pg_dump`. Storage objects are not covered by database backups — back the buckets up separately.

**Rotating a leaked service role key:** rotate in Supabase, update Vercel, redeploy. Existing sessions survive, since they're signed with `SESSION_SECRET`, not the Supabase key.

**Rotating `SESSION_SECRET`** invalidates every session and logs everyone out. That is the intended tool if you think a session token leaked.

**Adding a teammate:** an admin does it in `/panel/team`. Never by inserting a row directly — the code must be generated and hashed by the application, and a hand-inserted row will not have a valid `code_hash`.
