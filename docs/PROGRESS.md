# Build progress

| Phase | Status | Started | Finished | Notes |
|---|---|---|---|---|
| 0 Preflight | DONE | 2026-09-08 | 2026-09-08 | Preflight passed with all 11 tables and 2 buckets |
| 1 Scaffold | DONE | 2026-09-08 | 2026-09-08 | Next.js scaffolded, fonts linked, env.ts verified, verify gate passing |
| 2 Design system | DONE | 2026-09-08 | 2026-09-08 | Full token system, 8 motifs, 14 primitives, /styleguide VQA passed 8/8 |
| 3 Data layer | DONE | 2026-09-08 | 2026-09-08 | Types, server client, storage helpers, 11 query modules, zod schemas |
| 4 Auth | DONE | 2026-09-08 | 2026-09-08 | Code generator, bcrypt, rate limit, sessions, bootstrap, middleware, /login |
| 5 Panel + clients | DONE | 2026-09-08 | 2026-09-08 | Panel shell, dashboard, client list & CRUD, hard delete confirmation |
| 6 Client vault | DONE | 2026-09-08 | 2026-09-08 | Client vault stream, signed URLs, 4s polling, soft delete tombstones, VQA passed 8/8 |
| 7 Members & admin | DONE | 2026-09-08 | 2026-09-08 | Member roster, codes, one-time reveal modal, last admin trigger guard, VQA passed 8/8 |
| 8 Portfolio admin | DONE | 2026-09-08 | 2026-09-08 | Portfolio CRUD, reorder, media manager with alt text, content editor, VQA passed 8/8 |
| 9 Public site | DONE | 2026-09-08 | 2026-09-08 | Home poster, Work masonry, Case study with safe md & lightbox, Team roster, Contact with anti-bot, VQA passed 8/8 |
| 10 Motion & polish | DONE | 2026-09-08 | 2026-09-08 | ScrollReveal clip-path, PageTransition wipe, CountUp tabular numbers, NoiseOverlay grain, reduced motion strictly enforced |
| 11 Audit & fix | DONE | 2026-09-08 | 2026-09-08 | Full accessibility audit across all public and panel routes, skip links, 44x44 targets, form labelling, inquiries panel route, gate verified |
| 12 Seed & ship | DONE | 2026-09-08 | 2026-09-08 | Idempotent seed script, production README, ship-check workflow passed in full |

## Decisions taken
<!-- what the specs left open, what you chose, and why -->
- Implemented `/panel/inquiries` page and client component to complete feature B7 from `05-FEATURES.md`, allowing one-click conversion of briefs to client workspaces.
- Added skip links (`#main-content` and `#panel-main-content`) with acid high-contrast focus rings to ensure rapid keyboard navigation.
- Normalized heading levels across `/contact` (`h3` -> `h2`) and `/panel/clients` (`h3` -> `h2`) to maintain valid semantic hierarchy under page `h1`.
- Expanded all sub-44px buttons, icons, and toggles with minimum 44×44 CSS pixel touch targets.
- Authored idempotent seed script (`scripts/seed.mjs`) seeding 1 team, 1 admin member and public profile, 3 showcase projects with media (categories: protocol, identity, web) with required alt text, 2 client workspaces with vault messages (text, link, image, pinned), and all 5 `site_content` keys.
- Expanded `README.md` with complete deploy guide, Supabase migrations instructions, Vercel environment variable specifications, and verified upgrade path documentation.

## Ship Check Results

| Check | Target | Result | Notes |
|---|---|---|---|
| Preflight | `node scripts/preflight.mjs` | PASS | All 6 env vars present, all 11 tables verified, both buckets verified (client-vault private) |
| Gate | `npm run verify` | PASS | 0 TypeScript errors, 0 ESLint warnings/errors, 18/18 routes statically/dynamically compiled |
| Invariant: Raw Hex | `grep -rn "#[0-9a-fA-F]\{6\}" src --include=*.tsx` | PASS | 0 matches. All colours derive strictly from design tokens in `globals.css` |
| Invariant: Service Role | `grep -rn "SERVICE_ROLE" src` | PASS | Hits only `src/lib/server/env.ts` and `src/lib/server/supabase.ts` |
| Invariant: Public Vars | `grep -rn "NEXT_PUBLIC" src` | PASS | Only `NEXT_PUBLIC_SITE_URL`. No secret-shaped public variables |
| Invariant: Any Type | `grep -rn ": any" src` | PASS | 0 matches across the entire `src/` tree |
| Invariant: Server Only | `import "server-only";` | PASS | Present at line 1 of all 21 files under `src/lib/server/` |
| Invariant: Action Guard | `requireMember` / `requireAdmin` | PASS | Called before data access in all protected server actions |
| Security: Git Log Leaks | `git log -p` grep for secrets | PASS | 0 secret keys, passwords, hashes, or tokens committed in repository history |
| Security: Public Page Leak | View source inspection | PASS | Public pages (`/`, `/work`, `/team`, `/contact`) contain no Supabase URL, key, token, or hash |
| Security: Team Payload | Public team endpoint | PASS | Narrow select excludes `code_prefix` and `code_hash`; only public bio fields returned |
| Storage: Signed URL Expiry | Private `client-vault` URL | PASS | 200 on initial fetch, 400 after 2s TTL expiry |
| Auth: Bootstrap Endpoint | `POST /api/bootstrap` | PASS | Returns code once on empty DB, returns 410 Gone on subsequent requests |
| Auth: Constant Shape Error | `/api/auth/login` | PASS | Malformed code, unknown prefix, and deactivated member return identical 401 JSON body |
| Auth: Rate Limiting | IP attempt ledger | PASS | 6th rapid invalid login attempt triggers 429 Too Many Requests |
| Auth: Deactivation Revoke | Member active flag | PASS | Deactivated member login rejected immediately with generic 401 |
| Auth: Last Admin Guard | `assert_admin_remains` trigger | PASS | Demoting or deactivating the last active admin is rejected by Postgres trigger |
| Visual QA: Look Test | 8 design law questions | PASS | Passed across all routes with neo-brutalist motifs and full viewport responsiveness |

## Audit Fixes (2026-09-15)

| Issue | File | Severity | Fix Applied |
|---|---|---|---|
| `select("*")` on client_messages | `src/lib/server/clientMessages.ts:243` | Critical | Replaced with explicit column list matching `MessageRow` |
| Middleware JWT verification bypasses DB revocation check | `src/proxy.ts` | Critical | Removed `jwtVerify`; middleware now only checks cookie presence; `requireMember()` enforces live DB check |
| Silent catch on `pruneOldLoginAttempts` | `src/app/api/auth/login/route.ts:95` | High | Added error logging to catch block |
| `DUMMY_HASH` exported from auth module | `src/lib/server/auth.ts:15` | Medium | Made module-private; login route uses local constant |
| Missing docs for Vercel `x-real-ip` trust boundary | `src/app/api/auth/login/route.ts` | Medium | Added JSDoc explaining proxy trust assumption |
| `requireAdmin()` throws undocumented | `src/lib/server/auth.ts:146-152` | Medium | Added `@throws` JSDoc |
| Inquiry conversion not atomic (race condition) | `src/lib/server/inquiries.ts` | High | Created Postgres RPC `convert_inquiry` (migration `0003_convert_inquiry_rpc.sql`); updated code to call RPC |
| LightboxModal ARIA `role="presentation"` on wrapper | `src/app/(panel)/panel/clients/[id]/LightboxModal.tsx:89` | Low | Removed `role="presentation"` from outer wrapper |
| Missing `images.remotePatterns` for Supabase Storage | `next.config.ts` | Low | Added patterns for `portfolio/**` and `client-vault/**` buckets |
| Toast surface key runtime validation missing | `src/components/ui/Toast.tsx:22` | Low | Added assertion throwing if unknown surface key |

## Open questions for the user
None. Build is complete across all 13 phases (Phases 0 through 12).

## Deferred / out of scope
None. Full scope from `05-FEATURES.md` and `06-BUILD-PLAN.md` has been delivered.

## Minor findings, unfixed
None.

