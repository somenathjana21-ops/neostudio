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
- Pre-existing brutalist `<Card>` (`src/components/ui/Card.tsx:37-38`) spreads `{...props}` after `className`, allowing callers on `/panel` and `/panel/clients` to overwrite `p-6 shadow-travel` (matches baseline `03-panel-dashboard.png`; outside public overhaul scope, tracked for a dedicated panel follow-up).
- Pre-existing sub-44px targets exist on brutalist `/panel` and `/styleguide` links/toggles (`docs/screenshots/design-overhaul-phase7/qa-results.json`).

## Design overhaul — Phase 7 QA & Final Closeout (2026-12-18)

- Migrated the last remaining `(public)` route (`/testimonials`) to Editorial Archivist (`QuoteLedger` with `showEyebrow={false}`, paper serif opening, cobalt closing CTA), added `EditorialMarkdown` so `/work/[slug]` no longer imports brutalist `MarkdownRenderer`, and locked ESLint `no-restricted-imports` across all of `src/app/(public)/**/*.{ts,tsx}`.
- Isolated `Archivo_Black` into `src/lib/shared/fonts.ts`, removing it from `src/app/layout.tsx` and mounting it only on `(panel)/panel/layout.tsx`, `login/page.tsx`, `styleguide/page.tsx`, `error.tsx`, and `not-found.tsx`. Browser checks confirmed `loadedArchivo: false` on `/`, `/work`, and `/testimonials`, and `"Archivo Black"` active on all brutalist routes.
- Fixed `/work/[slug]` discipline tag links to ≥44×44px (`smallTargets: []` at 375/768/1440), added `.ed-focus-dark` + opaque `bg-ed-obsidian` scrim to `CaseStudyGallery` lightbox (`Close ✕` focus ring verified as `rgb(201, 242, 39)` / `ed-acid`), and changed multi-line case-study summaries to upright serif.
- QA (`scripts/capture-phase7.mjs` & `scripts/lighthouse-phase7.mjs`): full 375/768/1440 captures for `/testimonials`, `/work/firesense-company` (1:1 + lightbox), `/work/based-graphic-designs` (2:3 portrait), reduced-motion PNGs (`/testimonials`, `/team`, `/contact`), `/login` (`0.00` pixel diff vs baseline), `/styleguide`, `/not-found`, and authenticated `/panel*` (`panel-diff-1440.png` `3.48%` delta confirmed visually to be dynamic DB names/counts/timestamps only).
- Lighthouse 13.9.0 across all 6 public routes (desktop & mobile): Performance **100**, Accessibility **100**, SEO **100**, CLS **0** across all 6 routes (desktop LCP 187–684ms, mobile LCP 666–1511ms); Best Practices **100** on 5 routes and **77** on `/team` (caused by third-party cookies from the external Pinterest avatar URL).
- Gate: `npm run verify` exit 0; independent `gatekeeper` **GATE PASS**; independent `art-director` **PASS** (0 Rebuild, 0 Major). NOT VERIFIED: native Safari/Firefox, physical iOS Safari viewport-bar behaviour, sustained 60fps on physical hardware. Walkthrough: `docs/walkthrough-phase7-qa.md`.

## Design overhaul — Phase 6 Team + Contact (2026-12-18)

- Replaced brutalist `/team` and `/contact` with the Editorial Archivist system: `/team` uses `TeamGrid`, `EditorialPortrait` (B&W `aspect-[4/5]` mats + framed italic monogram fallback, eager loading for roster plates), safe `http(s)`/`mailto` social link normalization, 2-column mono skills, an obsidian three-row `ProcessLedger`, and a cobalt closing band.
- `/contact` uses a 45/55 obsidian/paper split with `EditorialContactForm` (underline inputs, `ed-input-light` budget radio pills, AA `ed-flare` inline errors, accessible confirmation panel, reusing `submitInquiryAction`, honeypot, and 2.5s timing guard). Moved the footer quick-inquiry band into `FooterInquiryBand` so `/contact` suppresses the duplicate footer form cleanly, and added a fallback year on `EditorialFooter` copyright.
- Refined `src/lib/server/memberProfiles.ts` to select only `members(display_name)` while keeping the `.eq("members.is_active", true)` filter, deleted legacy `src/app/(public)/contact/ContactForm.tsx`, and extended ESLint `no-restricted-imports` to `team/**` and `contact/**`.
- QA: production-build headless Edge captures across 375/768/1440 (`docs/screenshots/design-overhaul-phase6/`), `smallTargets: []`, 12/12 `/team` and 18/18 `/contact` tab stops with 2px solid focus rings, budget-pill keyboard check, reduced-motion overflow check, timing rejection (`0` DB rows), valid submission (`1` DB row verified + cleaned up), and `pageErrors: []`.
- Gate: `npm run verify` exit 0; independent `gatekeeper` **GATE PASS**; independent `art-director` re-audit **PASS** (0 Rebuild, 0 Major). NOT VERIFIED: native Safari/Firefox, physical iOS bar behaviour, populated member social links on live DB data, Lighthouse & `/panel` pixel diff (scheduled in Phase 7). Walkthrough: `docs/walkthrough-phase6-team-contact.md`.

## Design overhaul — Phase 5 Home (2026-12-18)

- Replaced the brutalist home with the editorial home: paper serif hero, 200vh desktop cluster-to-row project arc, mobile scroll-snap strip, reduced-motion static row, manifesto + perspective deck, discipline/KPI band, cobalt selected-work band, quote ledger, and team teaser. All metrics and records use real site content and Supabase data.
- Added optional `home.hero` editorial headline/subcopy fields without changing the panel form or existing content shape. Code fallbacks keep the public hero populated until a future panel update exposes those fields.
- QA fixes: broken team avatars now fall back to a monogram; the mobile perspective deck became a static grid so links are not covered; the shared project overlay now mounts and unmounts deterministically; the overlay cover loads eagerly; Next.js 16's deprecated image `priority` prop was replaced with `preload`/`eager` handling.
- QA: production-build Chromium captures at 375/768/1440 for hero stops, every home section, mobile strip, reduced motion, overlay open/close, keyboard focus, and full pages in `docs/screenshots/design-overhaul-phase5/`. Final capture: every visible image completed with non-zero natural width before each screenshot, no horizontal overflow, no console/runtime/hydration errors, overlay removed on Escape, focus returned to the exact card, and hero focus showed a computed 2px ring.
- Performance: Lighthouse desktop 100 performance/100 accessibility, LCP 240ms, CLS 0; mobile 100/100, LCP 881ms, CLS 0. Reports and summary are in `docs/screenshots/design-overhaul-phase5/performance/`.
- Gate: `npm run verify` exit 0; invariant checks passed with the documented pre-existing exceptions for Next.js `"use server"` directive ordering and the intentionally public inquiry action. Independent art-director re-audit: **PASS** across all 30 refreshed captures; independent gatekeeper build/invariant report reviewed. NOT VERIFIED: native Safari/Firefox, exact sustained 60fps on physical iOS hardware, physical-iOS viewport-bar jumps, and an authenticated `/panel` pixel diff. Walkthrough: `docs/walkthrough-phase5-home.md`.

## Design overhaul — Phase 4 PortalCorridor + polarity (2026-12-18)

- Added the desktop `/work` Portal-Frame Z-Depth Corridor: sticky `100svh` stage, 450vh five-project track, CSS 3-D receding frames, mixed-ratio plates, lower-left HUD, tick rail, pointer hover-open pill, and discrete archive index. Plate transforms/opacity/camera drift remain MotionValues; React state updates only when the active project changes.
- Added `WorkExperienceProvider` + `WorkModeHeader`: Corridor/Index and Grid/Ledger URL modes, instant obsidian/paper polarity, `neostudio_work_polarity` persistence, server-read first paint, and a fixed corridor sun/moon control. Reduced-motion and mobile requests resolve to the server-visible paper Index.
- Keyboard behaviour verified: Arrow keys, Home, End, tick navigation, focus-driven bay scrolling, rapid repeated arrows, 44px targets, visible 2px acid/cobalt focus rings, and overlay Escape/Back/focus-return parity from corridor plates.
- QA: production-build Chromium screenshots at 375/768/1440 for Index, obsidian/paper corridor, overlay, mobile fallback, reduced motion, and explicit keyboard focus in `docs/screenshots/design-overhaul-phase4/`. All five corridor stops are captured in both polarities at both desktop widths; corridor-origin overlay captures confirm the scrim hides the HUD; the 768px overlay now stacks instead of leaving an empty media column. No development indicator, horizontal overflow, console/runtime errors, or hydration warnings. Lighthouse: desktop performance/accessibility 100, mobile performance 99/accessibility 100, CLS 0. Filter fallback (`?category=web`) confirmed the paper Index.
- Gate: `npm run verify` exit 0; independent gatekeeper and invariant checks passed. Independent art-director re-audit: **UNCONDITIONAL PASS** for the Phase 4 public visual/art-direction, with no remaining must-fix visual issue. NOT VERIFIED: native Safari/Firefox, exact 60fps capture on physical iOS hardware, modified-click new-tab launch in the in-app browser, and an authenticated `/panel` image diff (source isolation + login pixel comparison are recorded). Walkthrough: `docs/walkthrough-phase4-portal-corridor.md`.

## Design overhaul — Phase 3 ProjectOverlay (2026-12-18)

- Added `ProjectOverlayHost` + `ProjectLinkCard`: plain left-click opens an instant split overlay; browser Back/Escape/close dismiss it; focus is trapped and returns to the exact trigger; Next-piece advances without adding history. Modified/middle clicks retain native link behaviour.
- Overlay uses the editorial split plate + hairline spec rows, an obsidian scrim, real project data, 44px controls, and the reduced-motion branch. “Read full case study” now uses a history-replacing full-page navigation so Back returns to the index.
- QA: 375/768/1440 index + overlay screenshots in `docs/screenshots/design-overhaul-phase3/`; no horizontal overflow, runtime errors, or console errors; focus wrap, Back, Escape, Next-piece, and SSR fallback checked in Chromium.
- Gate: `npm run verify` exit 0. NOT VERIFIED: native Safari/Firefox, modified-click new-tab launch in the in-app browser, reduced-motion visual replay (code path confirmed). Walkthrough: `docs/walkthrough-phase3-project-overlay.md`.

## Design overhaul — Phase 2 /work index + case study (2026-12-18)

- New `src/lib/server/editorialProjects.ts` (server-only enrichment: cover↔media dimension matching, stable 01..N indices, `EditorialProjectView`) — placed in lib/server per architecture rule, not generic plan path.
- `/work` rewritten editorial: serif dynamic-year H1 ("Selected work, 2024 — 2026" from data), data-derived category chips + tag chip (URL state `?category=&tag=` preserved), Grid/Ledger toggle via `?layout=` (server-rendered, `WorkIndexView`), polarity cookie read into `[data-work-polarity]` wrapper (toggle UI lands Phase 4), editorial empty states. Hover second-media swap intentionally dropped (single MediaPlate).
- `/work/[slug]` rewritten editorial monograph: preview auth gate + metadata + static params preserved verbatim; breadcrumb index, hairline spec strip (real fields only), tag links, matted 16/10 hero, summary/body (62ch), monumental Next-project band. `CaseStudyGallery` classes restyled editorial (logic/focus-trap untouched; TapeStrip removed).
- QA (875px Chromium): grid 5 cards ✓, ledger 5 rows ✓, bogus-category empty state ✓, case study luxe-cp specs+hero ✓, lightbox open/focus/Esc-return ✓, next band ✓. NOT VERIFIED: 375/768/1440, keyboard-only full traversal, Lighthouse, portrait-project hero (based-graphic-designs), preview-mode with real member code.
- Gate: `npm run verify` exit 0. Screenshots: `…\Temp\opencode\neostudio-phase2\`.

## Design overhaul — Phase 1 tokens/fonts/shell (2026-12-18)

- Docs amended: `01-ART-DIRECTION.md`, `02-DESIGN-TOKENS.md`, `.agents/rules/20-design-law.md` now scope brutalist law to `/panel`+`/login`+`/styleguide`+errors; public governed by `DESIGN-OVERHAUL-PLAN.md`.
- `globals.css`: namespaced `ed-*` @theme tokens + `[data-work-polarity]` runtime vars appended; brutalist tokens untouched. New `src/lib/editorial/{tokens,format}.ts` (surface keys, `*italic*` segment parser, year-range, aspect strategy).
- New `src/components/editorial/`: EditorialHeader (pill nav + mobile obsidian menu), EditorialFooter (serif CTA + QuickInquiryForm reusing `submitInquiryAction`), MediaPlate (matted contain/cover + typographic fallback), Reveal, ProjectDot. ESLint `no-restricted-imports` guard on `src/lib/editorial/**` + `src/components/editorial/**` (verified firing; extend to `(public)/**` after migration).
- `(public)/layout.tsx`: Instrument Serif loaded there only; brutalist Header/Footer/CursorBlob/PageTransition removed from public shell (files kept). Archivo Black deliberately stays in root layout until Phase 6 (not-yet-migrated public sections, `/login`, `/styleguide`, error pages still use it — font-download isolation deferred, recorded in plan).
- QA (875px Chromium): home header/footer editorial ✓ (Instrument Serif computed on footer H2); `/login` + `/styleguide` pixel-identical brutalist, Archivo intact ✓. NOT VERIFIED: 375/768/1440 matrix, mobile menu at 375, `/panel` dashboard (auth), Lighthouse. Header given blurred paper bar after transparent version collided over dark footer (adaptive tint deferred to section migration).
- Env note: Supabase service-role JWT intermittently rejected as "issued at future" after dev-server restart (pre-existing, unrelated; succeeds on retry).
- Gate: `npm run verify` exit 0. Screenshots: `…\Temp\opencode\neostudio-phase1\`.

## Design overhaul — Phase 0 spikes (2026-12-18)

- Plan locked in `docs/DESIGN-OVERHAUL-PLAN.md` (public-first editorial overhaul; Gemini Hydrogen·High ×2 rounds, user-approved defaults). No site code changed.
- Spikes run + deleted: corridor `preserve-3d` PASS in Chromium (click hit-test PASS, discrete index updates PASS-mechanism; Safari/Firefox/60fps NOT VERIFIED); hero arc FAILS locked criterion at 100% (plates bury H1 — re-spike math in Phase 5).
- Cover audit: 5 published projects; 450×338 low-res ×2 (cap plates ≤560px), one 2:3 portrait (matted contain required). Baselines + computed token styles in `docs/PHASE0-REPORT.md`.
- Gate: `npm run verify` PASS after spike deletion (stale `.next` cache cleared). Next: Phase 1 (tokens/fonts/shell) only on user go-ahead; docs 01/02 + design-law amendment required at Phase 1 start.

