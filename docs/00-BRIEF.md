# 00 — Brief

## What this is

**NEOSTUDIO** — a public portfolio for a small freelance collective, plus a private panel where the team runs its client work.

Two audiences, one design language:

- **Prospective clients** arrive at the public site, look at work, and get in touch. The site's job is to make the collective look expensive and confident inside eight seconds.
- **The team** logs into `/panel` with a personal code and manages clients, keeps a shared vault of notes and files per client, and edits everything the public site shows.

## Why it looks like this

The reference is neo-brutalist / Y2K editorial: acid green, hard black rules, offset shadows, display type big enough to break out of its container, stickers, marquees, barcodes. It is loud, and that is the point — a design collective's own site is a portfolio piece. A restrained site would be a worse advertisement than a loud one, even if the loud one is less comfortable.

The `a11y-audit` skill in this repo is an **accessibility instrument, not a style guide**. Loud and accessible are not in tension: contrast ratios, focus rings, target sizes and motion safety are all satisfiable at full saturation. Accessibility findings are binding; taste findings are out of scope, and the skill is written not to produce them.

The `art-director` agent is the counterweight. It uses the browser to screenshot every page and score it against the look test in `docs/01-ART-DIRECTION.md` §7. Its job is to catch the real failure mode of AI-built sites, which is not ugliness but blandness.

## Why code-only auth

The team is small and known to each other. Email plus password plus reset flows is real infrastructure for a group who will hand each other credentials in person or over a call anyway.

The tradeoff is explicit, not accidental: a code is a bearer credential, there is no self-serve recovery, and a shared code is indistinguishable from a legitimate login. `docs/03-AUTH-SPEC.md` §1 sets out the threat model and the mitigations. Read it before deciding this design is fine — and if the collective grows past roughly a dozen people, or starts holding client material that would matter if it leaked, revisit it.

## Why no Supabase Auth, and no browser Supabase client

Once auth is code-based, `auth.uid()` doesn't exist, so RLS policies have nothing to key on. Rather than build a half-working policy layer and rely on it, the project takes the opposite posture: RLS on with zero policies, no anon key in the browser, and every query running server-side through the service role after an explicit authorisation check.

This makes authorisation entirely an application-code concern. That is a real cost — it means `requireMember()` at the top of every action, and it means a forgotten check is a hole rather than a caught error. It is accepted deliberately because the alternative is a policy layer that looks like security without being it.

## What success looks like

- A visitor on a phone can browse the work and send an inquiry without hitting a broken layout or an unreadable colour pairing.
- A team member can open a client on their phone between meetings and find the file someone dropped there last week.
- An admin can add a new freelancer to the team in under a minute and revoke them in one click.
- Nobody on the team has to edit code to change a headline, add a project, or swap a cover image.

## What this is not

Not a CRM. Not an invoicing tool. Not a client-facing portal — clients never log in; the vault is internal. Not a chat app: the vault is a per-client memory, not a messaging product, which is why 4-second polling is sufficient and Realtime is not built.
