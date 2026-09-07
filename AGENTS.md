# AGENTS.md — NEOSTUDIO

Antigravity reads this file as a Rule. The full rule set is split across `.agents/rules/` because a single Rules file is capped at 12,000 characters.

**Read all five rules files before your first action:**

- `@.agents/rules/00-core.md` — what is being built, the five hard rules, the stack, delegation, stop conditions
- `@.agents/rules/10-architecture.md` — folder structure, server-first, data access, type discipline
- `@.agents/rules/20-design-law.md` — the aesthetic, banned layouts, composition laws, colour pairing
- `@.agents/rules/30-security.md` — code-based auth, service role confinement, RLS posture
- `@.agents/rules/40-verification.md` — the gate, visual QA, artifacts, honesty

## Specifications

| File | Settles |
|---|---|
| `docs/00-BRIEF.md` | what is being built and why the odd choices were made |
| `docs/01-ART-DIRECTION.md` | how it must look — read before any UI work |
| `docs/02-DESIGN-TOKENS.md` | the closed colour, type and spacing vocabulary |
| `docs/03-DATA-MODEL.md` | schema, RLS posture, storage |
| `docs/04-AUTH-SPEC.md` | code-based auth and its threat model |
| `docs/05-FEATURES.md` | exact scope — nothing outside it gets built |
| `docs/06-BUILD-PLAN.md` | thirteen phases, in order |
| `docs/07-VISUAL-QA.md` | the look test and how to answer it honestly |
| `docs/08-DEPLOY.md` | Supabase and Vercel setup |

## Workflows

- `build-phase` — run one phase end to end
- `visual-qa` — screenshot, score against the look test, fix, re-audit
- `ship-check` — pre-deploy verification

## Agents

`schema-keeper`, `auth-warden`, `surface-smith` build. `art-director` and `gatekeeper` report and never fix. Keep those roles separate — an agent that audits its own work grades it generously.

## The one thing most likely to go wrong

Not bugs. Blandness. Left alone, an AI builds a centred hero at 64px with two buttons and three equal cards below, and that layout is invisible to a prospective client. `docs/01-ART-DIRECTION.md` §1 lists what is banned outright, and §7 is the test that catches it. Both matter more than they look.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
