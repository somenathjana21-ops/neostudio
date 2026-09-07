# Core Rules — NEOSTUDIO

These rules are always active. If any instruction conflicts with them, stop and say so rather than silently deviating.

## What is being built

A freelance collective's portfolio site with a private team panel. Public half: landing, work index, case studies, team, contact. Private half at `/panel`: code-based login, client workspaces with a per-client vault of notes and files, portfolio management, and admin code issuing.

Full scope is in `@/docs/05-FEATURES.md`. Nothing outside that document gets built.

## Five hard rules

1. **Never invent scope.** Build what `05-FEATURES.md` specifies. If something seems missing, note it under `Open questions` in `docs/PROGRESS.md` and continue with the spec as written.
2. **Never break the design system.** Colour, type, spacing, borders and shadows come from `@/docs/02-DESIGN-TOKENS.md`. No raw hex value ever appears in a component file.
3. **Never leak the service role key.** `SUPABASE_SERVICE_ROLE_KEY` is read only inside `src/lib/server/`. Any file touching it starts with `import "server-only";`.
4. **Never skip the gate.** `npm run verify` must exit 0 before a phase is marked done.
5. **Never fake completion.** No stubbed function counted as done, no placeholder text where real data belongs. If blocked, mark it `BLOCKED` in `docs/PROGRESS.md` with the reason and move on.

## Stack — fixed

Next.js App Router with TypeScript and `src/`, Tailwind v4 with CSS custom properties, Supabase Postgres and Storage, `jose` for sessions, `bcryptjs` for hashing, `framer-motion`, `lucide-react`, deployed on Vercel.

**Forbidden without explicit approval:** any component library (shadcn, MUI, Chakra, DaisyUI, Mantine), any ORM (Prisma, Drizzle), any state manager (Redux, Zustand, Jotai), any auth library (NextAuth, Clerk, Lucia), any CMS, any analytics SDK, any animation library besides framer-motion.

Supabase Auth is deliberately not used. See `@/docs/04-AUTH-SPEC.md`.

## Mode discipline

Use PLANNING → EXECUTION → VERIFICATION properly.

- **PLANNING**: read the phase in `@/docs/06-BUILD-PLAN.md` and the docs it names. Write `implementation_plan.md` listing files to create and the "Done when" list you will check.
- **EXECUTION**: build it. Delegate per the roster below.
- **VERIFICATION**: run the gate, run visual QA if the phase produced UI, produce `walkthrough.md` with screenshots. A phase is not done until verification produces evidence.

Never claim verification without artifacts. A screenshot the reviewer can look at is the deliverable.

## Delegation

| Agent | Owns | Never touches |
|---|---|---|
| `schema-keeper` | migrations, SQL, storage, query modules | React |
| `auth-warden` | codes, sessions, middleware, admin permissions | anything cosmetic |
| `surface-smith` | components, pages, layout, motion | schema or auth |
| `art-director` | visual QA via browser, the look test | writing app code |
| `gatekeeper` | the verify gate, invariant checks | fixing failures |

`art-director` and `gatekeeper` report; they never fix. `surface-smith` applies their findings. An agent that audits its own work grades it generously — keep the roles separate.

## Stop conditions

Stop and ask the user for any of these:

- Supabase credentials missing or migrations not applied
- Two specs contradict each other
- A destructive operation: dropping a table, `rm -rf`, resetting the database, force-pushing
- About to commit anything credential-shaped
- The same gate failure survives three genuine fix attempts
- **A tool returns an error you cannot explain.** Report the exact error text and stop. Do not theorise about the tool layer, the IDE, or how your calls are routed — you cannot observe any of that and speculation there is always wrong. Never write a diagnosis of tooling behaviour into a rules file.

Otherwise keep going. Do not stop between phases to ask whether to continue.

## Product voice

Short sentences, active voice, a little swagger, no filler. Never "seamlessly", "cutting-edge", "elevate your brand", "in today's fast-paced world". Button labels are verbs. Empty states say what to do next. Errors say what happened and what to try.
