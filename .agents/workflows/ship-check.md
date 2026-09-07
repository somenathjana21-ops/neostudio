# Workflow: Ship check

Run once before the first deploy, and again after any change to auth or storage.

## Environment

```bash
node scripts/preflight.mjs
```

Verifies all six variables, all eleven tables, both buckets, that `client-vault` is private, and that the service role key is not accidentally the anon key. It prints no secret values — that is deliberate, and you do not need them.

## Gate

```bash
npm run verify
```

Plus the invariant greps from `40-verification.md`. Delegate to `gatekeeper`.

## Security spot checks

- View source on a public page — no Supabase URL, key or token present
- `grep -rn "SERVICE_ROLE" src` — only under `src/lib/server/`
- `git log -p | grep -iE "service_role|SESSION_SECRET"` — nothing ever committed
- Public team page network response — no `code_hash`, no `code_prefix`
- A signed vault URL 404s after 90 seconds

## Auth behaviour

- Bootstrap returns an admin code once, then `410 Gone` on a second call
- A valid code logs in; an invalid one, an unknown prefix and a deactivated member all fail identically
- Six rapid failures return 429
- A member deactivated mid-session is rejected on their next request
- Demoting the last admin is blocked with a clear message

## Visual

Run the `visual-qa` workflow across every public route one final time. Lighthouse accessibility on `/` and `/work` should be 95 or higher.

## Record

Write the result of every check into `docs/PROGRESS.md`. Anything you could not actually run gets `NOT VERIFIED` and the reason — never `PASS`.
