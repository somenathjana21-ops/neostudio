# Architecture Rules

## Folder structure

```
src/
  app/
    (public)/            marketing + portfolio, anonymous
    (panel)/panel/       authenticated team area
    api/                 route handlers, Node runtime
    globals.css          design tokens live here and nowhere else
  components/
    ui/                  primitives: Button, Card, Tag, Field, Marquee...
    public/              composed sections for the public site
    panel/               composed sections for the team panel
  lib/
    server/              server-only: Supabase admin client, auth, queries
    shared/              types, zod schemas, pure formatters
```

## Non-negotiables

**Server-first.** A component is a Server Component unless it needs state, effects or event handlers. Only then does it get `"use client"`, pushed to the smallest possible leaf. A page that marks its whole tree as client because one button needs `onClick` is wrong.

**All data access goes through `src/lib/server/`.** Components never build a Supabase query inline. Every table gets a query module: `lib/server/clients.ts`, `lib/server/projects.ts`, and so on.

**The browser never talks to Supabase.** There is no `NEXT_PUBLIC_SUPABASE_*` anything. No browser Supabase client exists in this project. Reads and writes happen in Server Components, Server Actions and Route Handlers.

**Every mutation validates with zod** from `lib/shared/schemas.ts` before touching the database — including admin-only actions.

**Every panel mutation calls `requireMember()` or `requireAdmin()` first.** Middleware is a redirect convenience, not a security boundary. Authorise inside the action itself.

**Narrow selects.** Never `select("*")` on `members` — that table holds `code_hash`. Name columns explicitly. Public queries read `member_profiles` joined to `members(display_name)` and nothing more.

## Import casing

Import paths must match filenames exactly, including case. Windows is case-insensitive and Vercel's Linux build is not, so `ui/button` resolving to `Button.tsx` works locally and breaks the deploy. Components are PascalCase files; import them PascalCase.

## Type discipline

No `any` in application code. No `@ts-expect-error` without a comment naming the reason. Database types live in `src/lib/shared/database.types.ts` and no query module declares its own row shapes.

## Server Action shape

Return typed results, never throw a bare string across a module boundary:

```ts
type Result<T> = { ok: true; data: T } | { ok: false; error: string };
```

Every action: authorise, validate, act, revalidate the affected path, write to `audit_log` if it changed something a teammate would care about.

## Definition of done

**A component** renders real data, handles loading and empty and error states, is keyboard reachable with a visible focus ring, uses only design tokens, and has no `any` in its props.

**A page** has real metadata, a sensible title, verified behaviour at 375 / 768 / 1440, and no layout shift from font loading.

**A phase** has `npm run verify` exiting 0, every "Done when" item checked honestly, and a walkthrough artifact with screenshots if it produced UI.
