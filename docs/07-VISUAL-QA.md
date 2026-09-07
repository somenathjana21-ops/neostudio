# 07 — Visual QA Reference

The checklist `art-director` applies. The workflow that runs it is `.agents/workflows/visual-qa.md`.

## Why this exists

The realistic failure mode of an AI-built site is not that it breaks. It is that it works perfectly and looks like every other AI-built site: centred, evenly spaced, softly shadowed, entirely forgettable.

Nothing in a typecheck or a build catches that. Only looking at it does. Antigravity's browser subagent can look at it, which is the main reason this project is built here.

## The eight questions

Asked of every screenshot, at 1440, 768 and 375.

1. Is there one element at least 6× body-text size?
2. Does anything overlap another element or bleed past an edge?
3. Could I tell this apart from a generic template at a glance?
4. Is the layout asymmetric — is the eye pulled diagonally rather than straight down?
5. Do sections meet through colour change rather than whitespace?
6. Is there a density contrast on screen — something tight beside something open?
7. Does it look like a design studio made it, rather than a SaaS dashboard?
8. Would a prospective client stop scrolling within two seconds?

**Six of eight must be yes. Questions 1, 2 and 8 must always be yes.**

A no on 1, 2 or 8 is a **Rebuild** — delete the section and build it again from `01-ART-DIRECTION.md` §3. Not a tweak. Tweaking a generic layout produces a slightly less generic layout, which is still generic.

## Answering honestly

Each answer needs a one-line justification tied to what is visible. Compare:

> 3. Yes — looks distinctive.

That is worthless. It is a grade, not an observation.

> 3. No — hero is a centred H1 at ~64px over a white background with two buttons beneath. This is the default shape of every AI-generated landing page. Rebuild per §3.

That is actionable. The next agent knows exactly what to change.

An agent grading its own work grades it generously, which is why `art-director` has no write access and `surface-smith` does the fixing.

## Mechanical checks

While the browser is open, in the same pass:

- Console errors and hydration warnings
- Tab through every interactive element — focus visible at each stop, order matches visual order
- Modals: focus trapped, Esc closes, focus returns to the trigger
- OS reduced motion on — marquees static, reveals off
- No horizontal scroll at 375
- No layout shift as fonts load

## Common Rebuild triggers

Seen often enough to name:

- Hero headline rendered at a fixed 48–72px instead of `clamp(4rem, 14vw, 13rem)`. Everything else can be right and the page still reads as generic.
- Featured work as three equal cards. The spec calls for an uneven four-item arrangement.
- Every section wrapped in the same centred container, so the whole page is one column of blocks.
- Whitespace between sections instead of colour blocks butting together.
- `border-radius` creeping back onto cards.
- Blurred shadows replacing hard offsets.

## Recording

Look-test answers go into `walkthrough.md` alongside the screenshots, so a human can check the agent's judgement against the actual image. That comparison is the point — it is what stops the audit becoming a rubber stamp.
