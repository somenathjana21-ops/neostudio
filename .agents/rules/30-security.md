# Security Rules

Full specification in `@/docs/04-AUTH-SPEC.md`. Read it before writing any auth code, including its threat model — the mitigations exist for named reasons and dropping one silently is the failure this file prevents.

## The model, briefly

Members log in with a personal code. No email, no password. A code is a **bearer credential**, so the handling around it is what makes it safe.

Format: `NEO-<6 char prefix>-<16 char secret>`, Crockford base32, from `crypto.randomBytes`. The prefix is stored plaintext and indexed for lookup; the secret is bcrypt-hashed at cost 12.

## Non-negotiable

- Lookup by `code_prefix`, verify with `bcrypt.compare`. **Never compare plaintext in SQL.**
- Login failures are identical in body, status and shape for unknown prefix, wrong secret, and deactivated member. Run a dummy compare on the malformed-shape path so timing matches too.
- Rate-limit check happens **before** the code lookup, not after. Five failures per IP per 15 minutes returns 429.
- Store `sha256(ip + IP_HASH_PEPPER)`. Never a raw IP.
- `requireMember()` re-reads `is_active` and `role` from the database on every call. This is what makes revocation immediate. Never cache it into the JWT alone.
- Code plaintext is returned exactly once, at generation, in a response body. Never in a log, a toast, a URL, `localStorage`, an error message, or `audit_log.meta`.
- Session is a `jose` HS256 JWT in an httpOnly, sameSite=lax, secure-in-production cookie. Seven days, no sliding refresh.
- No secret is ever prefixed `NEXT_PUBLIC_`. If you are about to add one that is, you have made an architecture mistake.

## RLS posture

Every table has row level security **enabled with zero permissive policies**. This is deliberate, not an oversight.

Because auth is code-based, there is no `auth.uid()` for policies to key on. Rather than build a half-working policy layer and trust it, the anon key is never shipped to a browser and all access runs server-side through the service role, which bypasses RLS by design. A leaked project URL therefore exposes nothing.

The cost: **authorisation correctness lives entirely in application code.** Every query module checks the caller first. That discipline is the security boundary.

## Storage

`portfolio` bucket is public — project imagery, served by CDN. `client-vault` is private; files are served only through signed URLs with a 60-second TTL, minted server-side after an authorisation check, requested on click rather than at render.

Validate uploads server-side on MIME **and** extension **and** size before the upload call. Never trust a client-supplied filename — generate a UUID and keep the original only as a display label, escaped on render.

## Never log

Codes, session tokens, signed URLs, service role keys. Not to console, not into an error message, not into the audit table.
