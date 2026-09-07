# 02 — Data Model

Canonical SQL lives in `supabase/migrations/0001_init.sql` and `0002_storage.sql`. This document explains the intent. **If the two disagree, the SQL wins** — it is what actually ran.

---

## Security posture: deny-all RLS

Every table has `ROW LEVEL SECURITY ENABLED` and **zero permissive policies**. That is not an oversight.

Because this project uses code-based auth rather than Supabase Auth, there is no `auth.uid()` to write policies against. Rather than invent a half-working policy layer, all database access happens server-side through the service role key, which bypasses RLS by design. Authorisation is enforced in `lib/server/` before any query runs.

The payoff: the anon key is never shipped to a browser, and if the Supabase project URL leaks, an attacker with the anon key can read nothing at all. The cost: **authorisation correctness lives entirely in application code**, so every query module must check the caller first. `auth-warden` owns that discipline.

---

## Tables

### `teams`
One row in practice, but modelled properly so a second collective could be added later.
`id`, `name`, `slug` (unique), `created_at`.

### `members`
A person with panel access. No email, no password.

`id`, `team_id`, `display_name`, `role` (`admin` | `member`), `code_prefix` (unique, plaintext, indexed), `code_hash` (bcrypt), `avatar_url`, `is_active`, `last_login_at`, `created_by`, `created_at`.

The split between `code_prefix` and `code_hash` is the standard API-key pattern: the prefix is a public handle used to find the row in one indexed lookup, the secret half is verified by bcrypt. See `docs/04-AUTH-SPEC.md`.

Deactivation is `is_active = false`, never a delete — messages reference members and history must survive. Deleting a member is blocked by `on delete restrict` on `client_messages.member_id`.

### `member_profiles`
Public-facing bio, separate from the credential row so a page query can never accidentally select `code_hash`.

`member_id` (PK, FK), `headline`, `bio`, `skills[]`, `avatar_url`, `socials` (jsonb), `is_public`, `sort_order`.

**Query rule:** the public team page selects from `member_profiles` joined to `members(display_name)` only. `code_hash` and `code_prefix` never appear in a public query. Enforce with a narrow `select()` list, never `select("*")`.

### `clients`
A client workspace inside the panel.

`id`, `team_id`, `name`, `company`, `contact_email`, `status` (`lead|active|paused|won|lost|archived`), `accent_color` (a `SurfaceKey` string, so each client card gets a colour), `notes`, `created_by`, `created_at`, `updated_at`.

### `client_messages`
The per-client vault — the chat-style box where the team stores anything useful about a client.

`id`, `client_id`, `member_id`, `kind` (`text|image|file|link`), `body`, `attachment_path`, `attachment_name`, `attachment_mime`, `attachment_size`, `is_pinned`, `created_at`, `edited_at`, `deleted_at`.

Deletion is soft (`deleted_at`) so a teammate cannot silently erase shared context. A deleted message renders as a tombstone: "Message removed by <name>". Pinned messages surface in a sidebar above the stream.

`attachment_path` is a path inside the private `client-vault` bucket, never a URL. URLs are minted at render time and expire.

### `projects`
Portfolio entries.

`id`, `team_id`, `slug` (unique), `title`, `subtitle`, `summary`, `body_md`, `category`, `tags[]`, `cover_url`, `accent` (SurfaceKey), `client_name`, `year`, `role`, `external_url`, `is_published`, `is_featured`, `sort_order`, `created_by`, `created_at`, `updated_at`.

`is_published = false` is the default. Unpublished projects are invisible to every public query — filter in the query module, not in the component.

### `project_media`
Gallery images per project. `id`, `project_id`, `storage_path`, `public_url`, `alt_text`, `caption`, `kind`, `width`, `height`, `sort_order`, `created_at`.

`alt_text` is required for `kind = 'image'`. The admin upload form does not submit without it — this is an accessibility requirement, not a nicety.

### `site_content`
Editable copy for the public pages. `key` (PK), `value` (jsonb), `updated_by`, `updated_at`.

Keys are namespaced: `home.hero`, `home.intro`, `about.manifesto`, `contact.blurb`, `footer.cta`. Each value is a small typed object validated by a zod schema in `lib/shared/content.ts`. A missing key falls back to a default in that file so the site never renders empty.

### `inquiries`
Contact form submissions. `id`, `name`, `email`, `company`, `budget`, `message`, `converted_client_id`, `created_at`.

Admins can convert an inquiry into a client in one click, which creates the `clients` row and links back.

### `audit_log`
Append-only. `id` (bigserial), `member_id`, `action`, `entity`, `entity_id`, `meta` (jsonb), `created_at`.

Every code generation, revocation, role change, client deletion, and project publish writes here. **Never** log code plaintext, session tokens, or signed URLs into `meta`.

### `login_attempts`
Rate-limiting ledger. `id`, `ip_hash`, `code_prefix`, `succeeded`, `created_at`. Rows older than 24h are pruned by a cleanup call on login.

---

## Storage

Two buckets, created in `0002_storage.sql`:

| Bucket | Public | Contents | Access |
|---|---|---|---|
| `portfolio` | yes | project covers and gallery images | public URL, safe to CDN |
| `client-vault` | **no** | client attachments | signed URL, 60s TTL, minted server-side after authorisation |

Upload path conventions:
- `portfolio/projects/<project_id>/<uuid>.<ext>`
- `client-vault/clients/<client_id>/<uuid>.<ext>`

Limits enforced in the Server Action before upload, not only in the input element: images ≤ 10MB (`image/jpeg|png|webp|avif|gif`), files ≤ 25MB. Reject on MIME **and** extension mismatch. Never trust the client-supplied filename — generate a UUID and keep the original only as `attachment_name` for display, escaped on render.

---

## Types

Generate types rather than hand-writing them:

```bash
npx supabase gen types typescript --project-id <ref> > src/lib/shared/database.types.ts
```

If the CLI is unavailable, `schema-keeper` hand-writes the file to match the migration exactly and notes it in `docs/PROGRESS.md`. Either way `src/lib/shared/database.types.ts` is the single source of DB types, and no query module declares its own row shapes.

---

## Realtime — a deliberate omission

The client vault does **not** use Supabase Realtime. Realtime requires a browser-side Supabase client, which would mean shipping a key and inventing a JWT bridge for code-based auth. Instead:

- The message stream polls a Route Handler every 4 seconds while the tab is visible, and pauses on `visibilitychange`.
- New messages append optimistically on send, reconciling with the server response.
- The poll request sends the newest known message id and receives only what is newer.

This is the right call for a small team and is explicitly not a shortcut to fix later without discussion. Note the upgrade path (custom JWT signed with the project JWT secret, RLS keyed on a `member_id` claim) in the README and leave it alone.
