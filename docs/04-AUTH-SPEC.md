# 03 — Auth Spec (code-based)

No email. No password. A member pastes a code and is in. Every rule below exists because that model is a **bearer credential**, and bearer credentials are only as safe as the handling around them.

---

## 1. Honest threat model

Read this before implementing. It is not decoration.

| Property | Email + password | This design |
|---|---|---|
| Recovery when lost | self-serve reset | admin must reissue — **no recovery** |
| Phishing resistance | weak | weak |
| Shoulder-surfing / screenshot | password is hidden | code is pasted, often visible |
| Shared over WhatsApp | rare | **very likely** |
| Revocation | per account | per code, immediate |
| Attribution | reliable | reliable *if* codes aren't shared |

The dominant risk is a **member sharing their code**, deliberately or by pasting it into a group chat. No amount of server-side hardening fixes that. Mitigations that do help, all required:

- Codes are long enough to be unguessable, and rate limiting makes online attack useless.
- Every login writes `last_login_at`; the panel shows each member their own last login so an unexpected one is visible.
- Every admin action is written to `audit_log`, so a shared code still leaves a trail.
- Codes are revocable in one click and take effect on the next request, not the next session expiry.
- The login screen carries one line of plain copy: this code is personal, do not share it.

If the team later wants stronger guarantees, the upgrade is to add email + a second factor — not to patch this design. Note it in the README and leave it.

---

## 2. Code format

```
NEO-<PREFIX>-<SECRET>
      6 chars   16 chars
```

Both halves use Crockford base32 (`0123456789ABCDEFGHJKMNPQRSTVWXYZ` — no I, L, O, U, so it survives being read aloud or handwritten). Generate from `crypto.randomBytes`, never `Math.random`.

- `PREFIX` — 6 chars, stored plaintext in `members.code_prefix`, unique, indexed. It is a public handle: safe to show in the member list so an admin knows which code belongs to whom.
- `SECRET` — 16 chars ≈ 80 bits of entropy. Hashed with bcrypt cost 12. Never stored, never logged, never returned after generation.

Example: `NEO-7K2QXB-9F3MPZ8VQR4TNJ2W`

On generation, retry on a `code_prefix` unique-constraint collision (up to 5 times) rather than pre-checking — the database is the authority.

---

## 3. Login flow

`POST /api/auth/login`, Node runtime.

1. Parse `{ code }` with zod. Normalise: uppercase, strip whitespace and any non-alphanumeric except `-`.
2. **Rate limit first, before any DB lookup of the code.** Count rows in `login_attempts` where `ip_hash = H(ip)` and `created_at > now() - 15 min` and `succeeded = false`. If ≥ 5, return `429` with a plain retry message. This ordering matters — checking the code first leaks timing.
3. Split into prefix and secret. If the shape is wrong, still run a dummy `bcrypt.compare` against a fixed hash before returning, so a malformed code takes the same time as a valid-shaped wrong one.
4. `SELECT id, team_id, display_name, role, code_hash, is_active FROM members WHERE code_prefix = $1`.
5. If no row, or `is_active = false`, or `bcrypt.compare` fails → record a failed attempt and return the **same** response in all three cases: `401`, body `{ error: "That code isn't valid." }`.
6. On success: record the attempt as succeeded, set `last_login_at`, prune `login_attempts` older than 24h, mint the session, return `200`.

`ip_hash` is `sha256(ip + IP_HASH_PEPPER)`. Never store a raw IP. Take the IP from the platform header (`x-forwarded-for`, first entry) and treat it as untrusted input — cap its length before hashing.

---

## 4. Session

A signed JWT in an httpOnly cookie. `jose`, HS256, secret from `SESSION_SECRET` (≥ 32 random bytes).

```ts
// claims
{ sub: member.id, tid: member.team_id, role: member.role,
  name: member.display_name, iat, exp }
```

```ts
// cookie
name: "neo_session"
httpOnly: true
secure: process.env.NODE_ENV === "production"
sameSite: "lax"
path: "/"
maxAge: 60 * 60 * 24 * 7   // 7 days, no sliding refresh
```

`sameSite: "lax"` plus Server Actions' built-in origin checking covers CSRF for this app. Do not add a token layer on top; do not weaken to `sameSite: "none"`.

**The JWT is a cache, not the truth.** `role` and `is_active` can change while a session lives. Therefore:

```ts
// lib/server/auth.ts
export async function requireMember(): Promise<Session>  // verifies JWT, then
                                                          // re-reads the member row
export async function requireAdmin(): Promise<Session>    // requireMember + role check
```

`requireMember()` re-reads `members.is_active` and `members.role` from the database on every call and throws if the member was deactivated or demoted. This is what makes revocation immediate. Do not "optimise" it away — it is one indexed primary-key read.

Logout clears the cookie and writes an `audit_log` entry.

---

## 5. Route protection

`middleware.ts` matches `/panel/:path*` and redirects to `/login` when the cookie is absent or its signature fails. It performs **no database read** and makes **no authorisation decision** beyond "is there a valid-looking session".

Middleware is a redirect convenience. The real check is `requireMember()` / `requireAdmin()` at the top of every Server Action, Route Handler and panel page. A page that renders panel data without calling one of them is a security bug, regardless of middleware.

---

## 6. First admin — bootstrap

The team starts empty, so there is a chicken-and-egg problem. Solve it once and shut the door.

`POST /api/bootstrap`, guarded by `BOOTSTRAP_SECRET` in a header:

1. If any row exists in `teams`, return `410 Gone` immediately. **This check comes first.**
2. Compare the header to `BOOTSTRAP_SECRET` in constant time. Mismatch → `401`.
3. Create the team, create the first member with `role = 'admin'`, generate their code.
4. Return the code **once**, in the response body.
5. Never log it.

`scripts/bootstrap.mjs` calls this endpoint and prints the code with instructions to save it in a password manager. After the first run the endpoint is permanently dead because `teams` is non-empty — no flag to forget to flip.

---

## 7. Admin: issuing and managing codes

All under `/panel/team`, all requiring `requireAdmin()`.

**Generate** — admin enters a display name, optionally marks the new member as admin. The server generates the code, stores the hash, and returns the plaintext once. The UI shows it in a modal with a copy button, an explicit "you will not see this again" warning, and no way to reopen it. **Never** write it into a toast, the URL, `localStorage`, or the audit log.

**Regenerate** — replaces `code_prefix` and `code_hash`. The old code dies instantly. Same one-time reveal.

**Deactivate** — sets `is_active = false`. Takes effect on the member's next request because `requireMember()` re-reads the row.

**Promote / demote** — flips `role`. The database trigger `members_last_admin_guard` refuses to demote or deactivate the last active admin, so the UI never has to be the only thing preventing lockout. Surface that error message clearly rather than swallowing it.

**Delete** is not offered. `client_messages.member_id` uses `on delete restrict` and history must survive. Deactivate instead.

Every one of these writes to `audit_log` with the actor, the target, and the action — and no credential material.

---

## 8. Login UI

One field, full-bleed acid background, oversized mono input, ink border, hard shadow. Rules:

- `type="text"`, `autocomplete="off"`, `spellcheck="false"`, `autocapitalize="characters"`.
- Auto-format as the user types: uppercase, insert dashes after `NEO` and after the 6-char prefix.
- Paste handling must strip whitespace and newlines — people paste from chat apps.
- Show a masked/reveal toggle. Default masked, because people log in on shared screens and in calls.
- On failure, keep the field populated, announce the error with `role="alert"`, and never say which part was wrong.
- After a `429`, disable the button and show a countdown rather than letting them hammer it.
- No "forgot my code" link. Instead: "Lost your code? Ask a team admin to issue a new one."

---

## 9. Environment variables

```
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=     # server-only. never NEXT_PUBLIC_
SESSION_SECRET=                # openssl rand -base64 32
IP_HASH_PEPPER=                # openssl rand -base64 32
BOOTSTRAP_SECRET=              # openssl rand -base64 32
NEXT_PUBLIC_SITE_URL=
```

No secret in this project is ever prefixed `NEXT_PUBLIC_`. If you are about to add one that is, stop — you have made a mistake. `src/lib/server/env.ts` parses all of these with zod at module load and throws a clear message naming the missing variable, so a misconfigured deploy fails at boot rather than at 2am on a user action.
