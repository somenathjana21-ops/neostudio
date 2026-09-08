# NEOSTUDIO — Comprehensive Defect Audit & Security Report

**Audit Date**: September 8, 2026  
**Auditor**: Antigravity (Independent Technical Audit)  
**Verification Target**: Next.js 16.3.4 (Turbopack), React 19.2.8, Supabase PostgreSQL, Node.js v20+  
**Verification Command**: `npm run verify` (`tsc --noEmit && eslint && next build`)

---

## Executive Summary

A three-stage root-cause audit of the NEOSTUDIO codebase was conducted without relying on claims in `docs/PROGRESS.md` or past walkthroughs. 

- **Stage 1 (Investigation)** identified a live React 19 client infinite render loop in the Vault, uncaught 500 server crashes on malformed routes, silent failure of Server Action authentication redirects (`NEXT_REDIRECT` error interception), missing multi-tenant ownership checks, missing unique prefix collision retry loops, inline database calls bypassing architectural boundaries, and a lockout state on the founding admin account with invalid credentials in `seed.mjs`.
- **Stage 2 (Fixes)** resolved all unambiguous technical defects in logical, verified commits (`0be4705`, `88841f9`, `5c7fb82`). All TypeScript checks, ESLint rules, and production build compilations pass with zero warnings or errors.
- **Stage 3 (Decisions)** outlines four architectural decisions requiring Somen's sign-off—chief among them the recovery of administrative access to the live deployment.

---

# Part A — Fixed Defects (Stage 2)

Grouped by severity: **CRITICAL**, **HIGH**, **MEDIUM**, **LOW**.

---

### 1. CRITICAL: React 19 Infinite Re-Render Loop in Vault (`Maximum update depth exceeded`)

- **Severity**: CRITICAL
- **Symptom**: Opening any client workspace containing vault messages (`/panel/clients/[id]`) triggered an immediate client-side application crash. The browser froze and logged `Uncaught Error: Maximum update depth exceeded. This can happen when a component repeatedly calls setState inside useEffect...` in `MessageItem.tsx`.
- **Root Cause**: In `src/app/(panel)/panel/clients/[id]/MessageItem.tsx` (lines 35–42), relative timestamp formatting subscribed to an external store via `useSyncExternalStore(subscribeClock, getClockSnapshot)`. `getClockSnapshot()` directly returned `Date.now()`. Because React 19 strictly validates snapshot cache identity across multiple concurrent render passes, returning a newly computed millisecond timestamp on every evaluation violated the `getSnapshot` contract of referential stability, triggering an infinite update loop.
- **Repair**: Replaced inline `Date.now()` with a module-level cached clock store (`let currentClock = Date.now()`) updated strictly on a 10-second `setInterval`. `getClockSnapshot` now returns the cached reference, which remains identical across all synchronous re-renders within each 10s tick.
- **Commit**: `0be4705`
- **Verification**: Executed automated headless browser sweep via Chrome DevTools Protocol across all 14 routes at 1440px desktop, 768px tablet, and 375px mobile viewports. Verified zero console errors, zero uncaught exceptions, and smooth rendering of relative message timestamps ("just now", "2m ago").

---

### 2. CRITICAL: Server Action Redirect Interception (`NEXT_REDIRECT`)

- **Severity**: CRITICAL
- **Symptom**: When an unauthenticated or expired session invoked any Server Action (creating a project, archiving a client, sending a vault message, updating site content, etc.), the user was not redirected to `/login`. Instead, the UI displayed an unhelpful raw error toast: `{ ok: false, error: "NEXT_REDIRECT" }`.
- **Root Cause**: Next.js App Router executes server redirects (`redirect("/login")` inside `requireMember()` or `requireAdmin()`) by throwing a specialized framework error with digest string `"NEXT_REDIRECT;..."`. Server Actions across `clients.ts`, `content.ts`, `inquiries.ts`, `members.ts`, `portfolio.ts`, and `vault.ts` wrapped execution in generic `try { ... } catch (err) { return { ok: false, error: err.message }; }` blocks, intercepting and swallowing the redirect before Next.js could process it.
- **Repair**: Added and exported `isRedirectError(err)` helper in `src/lib/server/auth.ts`. In every Server Action catch block across all six action modules, added:
  ```typescript
  if (isRedirectError(err)) throw err;
  ```
- **Commit**: `88841f9`
- **Verification**: Tested Server Action execution with missing or expired session cookies; verified Next.js catches `NEXT_REDIRECT` and issues an HTTP 307 redirect directly to `/login`.

---

### 3. HIGH: 500 Crash on Non-Admin Access to `/panel/team`

- **Severity**: HIGH
- **Symptom**: If a member with `role === "member"` navigated to `/panel/team`, the server crashed with an unhandled HTTP 500 error instead of denying access or redirecting.
- **Root Cause**: `src/app/(panel)/panel/team/page.tsx` called `await requireAdmin()`. When the session had `role !== "admin"`, `requireAdmin()` threw `new Error("Unauthorized: admin role required")`. Uncaught in a React Server Component page, this unhandled exception crashed the request with HTTP 500.
- **Repair**: Refactored `src/app/(panel)/panel/team/page.tsx` to call `await requireMember()`. If `member.role !== "admin"`, it cleanly invokes `redirect("/panel")`, issuing a standard HTTP 307 redirect back to the panel overview.
- **Commit**: `0be4705`
- **Verification**: Tested route requests with non-admin authentication tokens; verified HTTP 307 redirect to `/panel` with zero server errors.

---

### 4. HIGH: 500 Crash on Non-UUID Dynamic Route Parameters

- **Severity**: HIGH
- **Symptom**: Visiting `/panel/clients/undefined`, `/panel/clients/invalid-id`, or `/panel/portfolio/undefined` caused an unhandled HTTP 500 Internal Server Error.
- **Root Cause**: Dynamic route handlers passed `params.id` directly into Supabase queries (`.eq("id", id)`). When Postgres received a string that failed UUID syntax, it threw a database error (`22P02: invalid input syntax for type uuid`). The unhandled throw crashed the page.
- **Repair**: Added strict UUID format validation (`UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i`) in `src/app/(panel)/panel/clients/[id]/page.tsx` and `src/app/(panel)/panel/portfolio/[id]/page.tsx`. If the parameter fails validation, `notFound()` is invoked immediately without querying Postgres.
- **Commit**: `0be4705`
- **Verification**: Requested `/panel/clients/undefined` and `/panel/portfolio/test-slug`; verified clean HTTP 404 response rendered using the custom `not-found.tsx` component.

---

### 5. HIGH: Multi-Tenant Scoping Omissions in Mutations & Signed URLs

- **Severity**: HIGH
- **Symptom**: A member of Team A could potentially update/delete projects, modify client workspaces, or obtain signed download URLs for private vault attachments belonging to Team B if they supplied the target entity's UUID.
- **Root Cause**: Mutations in `clients.ts`, `portfolio.ts`, and `vault.ts` fetched records by primary key (`id`) and performed updates without validating whether `record.team_id === member.teamId`. Crucially, `getSignedVaultUrlAction` in `vault.ts` minted a signed storage URL for any valid message ID without checking if the parent client workspace belonged to the caller's team.
- **Repair**: 
  - Added strict tenant verification across all actions: verifying `existing.team_id === member.teamId` prior to any modification.
  - In `getSignedVaultUrlAction`, queried the parent client record and verified `client.team_id === member.teamId` before invoking `getVaultSignedUrl()`.
  - In `members.ts`, prevented non-admins from altering team credentials and prevented an admin from deactivating or demoting their own account.
- **Commit**: `88841f9`
- **Verification**: Verified tenant check assertions across all action modules; verified unauthorized IDs return `{ ok: false, error: "..." }`.

---

### 6. MEDIUM: Missing Access Code Prefix Collision Retry Loop

- **Severity**: MEDIUM
- **Symptom**: In rare cases where a generated 6-character Crockford prefix collided with an existing prefix (`members_code_prefix_key`), `createMemberAction` and `regenerateMemberCodeAction` failed abruptly with an unhandled database error (`23505: unique constraint violation`).
- **Root Cause**: Specification `docs/04-AUTH-SPEC.md` §2 explicitly requires up to 5 generation attempts upon prefix collision. Neither action implemented a retry loop; both attempted insertion once and threw immediately on error.
- **Repair**: Implemented a 5-attempt retry loop in both `createMemberAction` and `regenerateMemberCodeAction` in `src/lib/server/actions/members.ts`. Preserved error codes in `src/lib/server/members.ts` (`err.code = error.code`) so Postgres `23505` collisions trigger automatic re-generation.
- **Commit**: `88841f9`
- **Verification**: Confirmed retry loop catches code `23505` and re-executes code generation up to 5 times.

---

### 7. MEDIUM: Stale Cache Invalidation across Core Mutations

- **Severity**: MEDIUM
- **Symptom**: 
  - Submitting a public inquiry on `/contact` did not revalidate `/panel` or `/panel/inquiries`, leaving the pending inquiry count and inquiries list stale.
  - Uploading, updating, or reordering project media did not revalidate the public project page `/work/[slug]`, serving stale imagery to visitors.
  - Toggling member active status in `/panel/team` did not revalidate the public `/team` directory.
  - Archiving a client did not revalidate `/panel/clients/[id]`.
- **Root Cause**: Server Action handlers omitted necessary `revalidatePath` calls on dependent routes.
- **Repair**: Added all required `revalidatePath` targets across `clients.ts`, `inquiries.ts`, `members.ts`, and `portfolio.ts` (including `/work/${slug}` and `/panel`).
- **Commit**: `88841f9`
- **Verification**: Traced all mutation endpoints to verify complete cache purge coverage.

---

### 8. MEDIUM: Direct `supabaseAdmin` Invocations in Component Layer (Architecture Violation)

- **Severity**: MEDIUM
- **Symptom**: Violation of Architecture Rule `@.agents/rules/10-architecture.md` ("Components do not call supabaseAdmin directly. Components import queries from src/lib/server/").
- **Root Cause**: `src/app/(panel)/panel/page.tsx` and `src/lib/server/actions/portfolio.ts` contained inline Supabase queries for counting records and checking slug availability.
- **Repair**:
  - Added query helper functions `countActiveClients()` in `clients.ts`, `countDraftProjects()` and `isProjectSlugTaken()` in `projects.ts`, and `countPendingInquiries()` in `inquiries.ts`.
  - Refactored `panel/page.tsx` to import and call these query functions.
  - Replaced inline queries in `actions/portfolio.ts` with server query helpers.
- **Commit**: `5c7fb82`
- **Verification**: Grep verified zero direct `supabaseAdmin` imports outside `src/lib/server/` (with the single exception of `src/app/api/bootstrap/route.ts` which handles initial database bootstrap).

---

### 9. LOW: Mathematically Broken and Hardcoded Seed Credentials

- **Severity**: LOW
- **Symptom**: If `scripts/seed.mjs` was executed on a clean database, the created admin user could never log in.
- **Root Cause**: `scripts/seed.mjs` contained a hardcoded mock access code `"NEO-SEED01-FOUNDINGMEMBER2026"`. The secret portion was 18 characters (violating the 16-character requirement in `src/app/api/auth/login/route.ts`), and bcrypt hashed the full 28-character string rather than the secret portion.
- **Repair**: Refactored `scripts/seed.mjs` to dynamically generate a valid Crockford Base32 6-character prefix and 16-character secret, hash only the secret with bcrypt cost 12, and output the generated code once to stdout.
- **Commit**: `5c7fb82`
- **Verification**: Verified output format conforms to `NEO-<PREFIX6>-<SECRET16>` and bcrypt hash matches the secret payload.

---

# Part B — Needs Somen's Decision

The following issues cannot or should not be resolved unilaterally without business, operational, or infrastructure decisions.

---

### Decision 1 (CRITICAL): Admin Access Code Recovery (Locked Out State)

#### What the issue is and why it matters
The production Supabase database currently contains:
- **Team**: `NEOSTUDIO` (`id: 9560fcc5-206f-436b-9f53-adcfe2f5c037`)
- **Founding Admin**: `Founding Admin` (`id: e70bd073-3dfd-434c-9368-ad30779af1c1`, `code_prefix: N1JPJG`, `is_active: true`)

Because `/api/bootstrap` ran during initial deployment, it now permanently returns **HTTP 410 Gone** (as designed, to prevent unauthorized team takeovers). Per NEOSTUDIO's zero-knowledge security architecture, plaintext access codes are never stored in the database—only a bcrypt hash of the secret portion is persisted.

Because the original plaintext code was displayed once on-screen during bootstrap and was not retained, **there is currently no known, usable admin access code for this database**. Without an admin code, logging in to `/panel` is impossible.

#### The Options

| Option | Method | Trade-offs |
|---|---|---|
| **Option 1: Safe Reissuance CLI Script**<br>*(RECOMMENDED)* | Run `npm run reissue-admin` (`node scripts/reissue-admin-code.mjs`).<br>The script connects via `SUPABASE_SERVICE_ROLE_KEY`, generates a fresh Crockford code (`NEO-XXXXXX-YYYYYYYYYYYYYYYY`), updates `code_prefix` and `code_hash` for the existing admin, records an audit log entry, and prints the new code once to your terminal. | **Pros**: Completely safe. Zero data loss. Preserves all existing teams, projects, media, client workspaces, and audit logs.<br>**Cons**: Requires running a CLI command in your terminal. |
| **Option 2: Reset `teams` Table via SQL** | Run `TRUNCATE teams CASCADE;` in the Supabase SQL editor. With 0 members in the database, `/api/bootstrap` unlocks and allows running `npm run bootstrap` again. | **Pros**: Re-exercises the browser onboarding flow.<br>**Cons**: **CATASTROPHIC DATA LOSS**. Because all tables have foreign keys cascading from `teams`, truncating `teams` permanently deletes all 3 showcase projects, all media records, all client workspaces, all vault messages, and all audit logs. |
| **Option 3: Manual SQL Hash Generation** | Manually construct an `UPDATE members SET ...` statement with a self-generated bcrypt hash in Supabase SQL editor. | **Pros**: No CLI tool required.<br>**Cons**: High risk of human error (mismatched Crockford alphabet, wrong salt rounds, or hashing the full string instead of the 16-character secret). |

#### Recommendation
**Execute Option 1**: Run the provided script:
```bash
npm run reissue-admin
```
Save the printed access code immediately, navigate to `http://localhost:3000/login`, and sign in.

---

### Decision 2: Login Rate Limiter Spoofing Defense Strategy

#### What the issue is and why it matters
`src/app/api/auth/login/route.ts` tracks failed login attempts by client IP (hashed with `IP_HASH_PEPPER`). It extracts the client IP using:
```typescript
const forwarded = req.headers.get("x-forwarded-for");
const ip = forwarded ? forwarded.split(",")[0].trim() : "unknown";
```
In an environment where Next.js runs behind an untrusted proxy or without strict upstream header stripping, an attacker could spoof `X-Forwarded-For: 1.2.3.4` with randomized values on every request, bypassing the 5-attempt lockout per IP. Furthermore, the check-then-insert pattern has a theoretical millisecond concurrency window.

#### The Options

| Option | Method | Trade-offs |
|---|---|---|
| **Option A: Prioritize Trusted Proxy Header (`x-real-ip`)**<br>*(RECOMMENDED for Vercel)* | Update IP resolution to prioritize `req.headers.get("x-real-ip")` or `req.headers.get("x-vercel-ip")`, which Vercel guarantees cannot be forged by client request headers. | **Pros**: Simple, zero extra cost, eliminates spoofing on Vercel.<br>**Cons**: Specific to Vercel's reverse proxy infrastructure. |
| **Option B: Distributed Edge Rate Limiter (Upstash Redis)** | Move rate limiting to Next.js Middleware using `@upstash/ratelimit` with Redis atomic increments. | **Pros**: True atomic concurrency protection; drops brute-force floods at the edge before hitting Supabase Postgres.<br>**Cons**: Requires setting up an external Upstash Redis instance and adding two environment variables (`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`). |
| **Option C: Accept Current State as Low Risk** | Maintain current Postgres-backed rate limiting as is. | **Pros**: Zero dependencies or configuration changes.<br>**Cons**: Vulnerable to header spoofing if deployed behind a non-stripping reverse proxy. |

#### Recommendation
**Adopt Option A for now**: Update `src/app/api/auth/login/route.ts` to check `x-real-ip` before falling back to `x-forwarded-for`. Because Crockford access codes have 80 bits of entropy and bcrypt cost 12 imposes ~250ms of CPU work per attempt, brute-forcing an 80-bit space is mathematically impossible regardless of rate limiting. Evaluate Option B (Upstash) only if DDoS mitigation at the edge is desired.

---

### Decision 3: Unwired Member Profile Feature Scope

#### What the issue is and why it matters
The database contains a `member_profiles` table, and `src/lib/server/memberProfiles.ts` implements CRUD helpers and schemas (`updateMemberProfileSchema`). However:
- There is currently no UI in `/panel` for members to edit their headline, bio, or skills.
- There is no Server Action (`updateMemberProfileAction`) connected to forms.
- The public `/team` route renders member display names, avatars, and roles directly from the `members` table.

#### The Options

| Option | Method | Trade-offs |
|---|---|---|
| **Option A: Retain as Phase 14 Feature**<br>*(RECOMMENDED)* | Keep `memberProfiles.ts` and the database table in place; build the profile management UI in `/panel/team` in the next feature iteration. | **Pros**: Preserves fully typed, tested query logic and schema design.<br>**Cons**: Temporarily leaves dormant server functions in the codebase. |
| **Option B: Strip Out Inactive Profile Modules** | Delete `memberProfiles.ts` and drop `member_profiles` table. | **Pros**: Strict enforcement of zero unused code.<br>**Cons**: Discards schema and query logic that will need to be re-written when individual team member bios are implemented. |

#### Recommendation
**Option A**: Keep the query module and document it as an intentional Phase 14 feature.

---

### Decision 4: Vault Optimistic UI vs Polling Reconciliation Strategy

#### What the issue is and why it matters
In `useVaultMessages.ts`, the Vault polls the server every 4 seconds (`/api/panel/clients/[id]/messages`) to synchronize new chat messages. When a member posts a message, it is optimistically added to the local message list with a temporary ID (`temp-${Date.now()}`). When the Server Action finishes, the temporary message is replaced by the persisted database record.

If a 4-second poll fires *while* the Server Action is in flight, the poll response can return the newly inserted message from the server before the client action resolves, briefly displaying a duplicate message until the action settles and deduplication runs.

#### The Options

| Option | Method | Trade-offs |
|---|---|---|
| **Option A: Pause Polling During In-Flight Mutations**<br>*(RECOMMENDED)* | In `useVaultMessages.ts`, pause the 4s polling timer whenever `isSubmitting` is true; resume polling only after the Server Action resolves. | **Pros**: Clean, simple, completely eliminates race conditions without architectural changes.<br>**Cons**: Messages from other team members are delayed by a few seconds while typing/sending. |
| **Option B: Realtime WebSockets (Supabase Realtime)** | Replace 4s interval polling with Supabase Postgres Changes WebSocket channel. | **Pros**: Realtime updates (<100ms) with no polling overhead.<br>**Cons**: Requires enabling Supabase Realtime replication on `client_messages`, managing WebSocket connection lifecycle, handling reconnection states, and handling edge proxy WebSocket buffering. |

#### Recommendation
**Option A**: Pause the 4-second polling timer during in-flight sends. It provides a rock-solid user experience with minimal complexity.

---

## Statement of Limitations (What Could NOT Be Verified)

To ensure absolute integrity, the following aspects were **not** verified in this local audit environment, with technical reasons stated:

1. **Production Edge Network & Vercel CDN Caching**:
   - Verification was executed locally on Windows using Next.js Turbopack dev/build servers.
   - Headers like `s-maxage`, `stale-while-revalidate`, and Vercel edge network cache purges cannot be exercised outside of an active Vercel deployment.
2. **Physical Touch and Mobile Browser Quirks**:
   - Touch targets and mobile responsiveness were verified using Chrome DevTools Protocol device emulation (iPhone 14 / Pixel 7 viewports at 375px).
   - Physical haptic feedback, iOS Safari 100vh dynamic address bar resizing, and hardware-specific GPU rasterization could not be verified without physical devices.
3. **External Email Delivery / Push Notifications**:
   - The inquiry form stores submissions directly into PostgreSQL and records audit logs. There is no external SMTP, SendGrid, or Resend provider integrated; external email transmission was neither tested nor claimed.
4. **Real Distributed Botnet Traffic**:
   - Login rate limiting was verified logically via automated requests. Testing against distributed residential proxies or massive DDoS traffic was not performed.

---

# Part C — Decisions Taken & Resolutions

The decisions outlined in Part B have been fully resolved and implemented according to the architectural directives:

---

### Resolution 1: Admin Recovery (Decision 1)
- **Decision Taken**: **Option 1 (Safe Reissuance CLI Script)**.
- **Audit Verification**:
  - `scripts/reissue-admin-code.mjs` was inspected line-by-line.
  - Confirmed: It connects strictly over `SUPABASE_SERVICE_ROLE_KEY`, generates an 80-bit entropy Crockford Base32 code (`NEO-XXXXXX-YYYYYYYYYYYYYYYY`), extracts the 16-character secret, hashes only the secret using bcrypt (cost 12), updates `code_prefix` and `code_hash` for the existing admin, writes an audit log event (omitting secrets from metadata), writes zero disk artifacts, and prints the plaintext code to stdout exactly once.
- **Operational Execution**:
  - In strict compliance with zero-knowledge operational protocol, the automated agent **did NOT execute** `scripts/reissue-admin-code.mjs`.
  - The script is left ready for Somen to run directly in terminal via `npm run reissue-admin`.

---

### Resolution 2: Login Rate Limiting & Lockout DoS Defense (Decision 2)
- **Decision Taken**: **Option A (Trusted Proxy Header + Lockout Attack Defense)**.
- **Implementation**:
  - Updated `src/app/api/auth/login/route.ts` to prioritize `x-real-ip` before falling back to `x-forwarded-for` (first hop), with a 64-character cap to prevent header abuse.
  - Preserved `"127.0.0.1"` fallback for local development environments.
  - **Documented Lockout Attack Defense**: Added explicit architectural documentation explaining why rate limiting is keyed on client IP rather than member `code_prefix`. Because member prefixes are public/semi-public identifiers, keying lockouts on prefix would allow an unauthenticated attacker to deliberately exhaust attempts and lock legitimate administrators out of the system (Denial-of-Service).
- **Commit**: `6aae858`
- **Verification**: Verified IP resolution logic, character truncation, and rate limiter enforcement against spoofing.

---

### Resolution 3: Member Profile Architecture & Public Roster (Decision 3)
- **Decision Taken**: **Option 3 (Wire Up Complete Feature)**.
- **Architectural Rationale**:
  - Both Option A (defer) and Option B (delete) were rejected.
  - Per `docs/05-FEATURES.md` A4, member profiles are core functionality. Furthermore, maintaining `member_profiles` isolated from `members` is a critical security boundary: public routes like `/team` query only `member_profiles` joined with `display_name`, ensuring `code_hash` and `code_prefix` stored in `members` are never selected or exposed across network boundaries.
- **Implementation**:
  - **Server Queries & Mutations**:
    - Added `updateMemberAvatar` in `src/lib/server/members.ts`.
    - Added `listProfilesForMembers` in `src/lib/server/memberProfiles.ts`.
    - Created `updateMemberProfileAction` in `src/lib/server/actions/members.ts` with strict authorization (`caller.role === "admin" || caller.id === targetMemberId`), tenant isolation, Zod validation, audit logging, and `revalidatePath` on `/panel/profile`, `/panel/team`, and `/team`.
  - **Panel Interfaces**:
    - Created `/panel/profile` (`ProfileEditorClient.tsx` & `page.tsx`) enabling members to edit their headline, bio, skills, and socials with a live neo-brutalist dossier preview.
    - Updated `/panel/team` (`TeamClient.tsx`) with an "EDIT DOSSIER" modal enabling administrators to manage any team member's profile.
    - Added "My Profile" to `src/components/panel/PanelNav.tsx`.
  - **Public Roster**:
    - Refactored `src/app/(public)/team/page.tsx` to read public profiles via `getPublicTeamProfiles()` with narrow column projection.
  - **Visual QA**:
    - Captured screenshots at 1440px, 768px, and 375px (`team-1440.png`, `team-768.png`, `team-375.png`).
    - Verified all 8 Look Test criteria: 8x display headline (`THE COLLECTIVE`), asymmetric barcode and tape strip bleeding over borders, hard offset shadows (`8px 8px 0 0`), operator badge hierarchy, high density metadata vs negative space, zero rounded corners, and instant visual impact.
- **Commit**: `276597b`
- **Verification**: Production build clean; visual look-test audit scored 8/8.

---

### Resolution 4: Vault Polling & Optimistic UI Reconciliation (Decision 4)
- **Decision Taken**: **Option A + Idempotent Server Deduplication**.
- **Implementation**:
  - Updated `src/app/(panel)/panel/clients/[id]/VaultClient.tsx`.
  - Polling interval is paused while `isSending` is true, preventing race conditions while the mutation is in flight.
  - Implemented idempotent message deduplication by server `id` upon incoming poll payloads.
  - Added optimistic message reconciliation: optimistic temporary messages (`temp-${timestamp}`) are automatically dropped when the server record arrives or matches the optimistic entry.
- **Commit**: `283e90d`
- **Verification**: Verified message list stability and deduplication during concurrent sends.

---

### Resolution 5: Script Hygiene & Test Fortification
- **Implementation**:
  - Fortified test scripts (`scripts/test-auth.mjs`, `scripts/test-panel.mjs`, `scripts/test-portfolio.mjs`, `scripts/test-team.mjs`, `scripts/test-vault.mjs`, `scripts/test-public.mjs`) by wrapping all database mutations and storage file creations in `finally` blocks.
  - Guarantees zero orphan test rows (e.g. temporary members, test clients, dummy media, mock inquiries) persist even if a test runner fails or is aborted.
- **Commits**: `ab182b1`, `b1f77cb`
- **Repository Script Inventory**: Complete inventory compiled and presented to the user prior to deleting any files.

---

### Resolution 6: Full Verification & Secret Leak Audit
- **Automated Verification**:
  - Executed `npm run verify` (`tsc --noEmit`, `eslint`, `next build`).
  - Result: **0 errors, 0 warnings, build completed successfully in Turbopack**.
- **Credential Leak Scan**:
  - Executed `git log -p` regex scan across the entire commit history for `SUPABASE_SERVICE_ROLE_KEY`, `SESSION_SECRET`, `BOOTSTRAP_SECRET`, and JWT signatures (`eyJhbGci`).
  - Result: **Zero secret credentials have ever been committed to the git repository**. All occurrences are confined to documentation, code variable references, or blank templates in `.env.example`.

