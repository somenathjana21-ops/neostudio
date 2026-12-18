# Design Law

> **Scope amendment (2026-12-18, user-approved overhaul):** Everything below (neo-brutalist aesthetic, banned layouts, six composition laws, colour-is-contrast with the acid palette, 3px borders/hard shadows, shadow-travel hover, clip-path motion) now applies **only to `/panel`, `/login`, `/styleguide`, and error pages**. Public routes (`(public)`) follow `docs/DESIGN-OVERHAUL-PLAN.md` instead (editorial system, hairlines, serif display, "Editorial Archivist" look-test). Never mix the two on one route. The accessibility invariants below (focus rings, 44px targets, keyboard operability, `prefers-reduced-motion` kills all motion, AA-only pairings via a typed surface key) apply in **both** systems. Stack rule unchanged: framer-motion only, no new animation/WebGL library without explicit approval (CSS 3-D transforms are CSS, not a library).

Full art direction is in `@/docs/01-ART-DIRECTION.md` and tokens are in `@/docs/02-DESIGN-TOKENS.md`. Read both before building any UI. This file holds the rules that must never be forgotten between reads. For public routes, read `docs/DESIGN-OVERHAUL-PLAN.md` first.

## The aesthetic

Neo-brutalist / Y2K editorial. Thick ink rules, hard offset shadows, acid colour, oversized display type, stickers, marquees, barcodes, halftone. It is loud on purpose. **Do not tastefully restrain it.** If your instinct is to soften a contrast, shrink a headline, round a corner or mute a colour, that instinct is wrong here.

## Banned outright

- Centred hero with a subtitle and two buttons
- Three equal cards in a row above 768px
- "Centred title, centred paragraph, grid of identical items"
- Every section in the same centred max-width container
- Section headings under 48px on desktop
- Rounded corners, blurred shadows, pastel gradients
- Whitespace as the only separator between sections

A section matching any of these gets deleted and rebuilt, not adjusted.

## Composition — four of six per section, six of six in the hero

1. **Scale jump** — one element at least 6× body-text size
2. **Asymmetry** — irregular column spans, never 1–12 centred twice running
3. **Overlap** — something breaks another element's bounding box
4. **Edge tension** — something runs to or past the viewport edge
5. **Density contrast** — a dense block beside an open one
6. **Colour block separation** — sections butt together, colour change is the separator

## Colour is a contrast rule, not a preference

Each surface has exactly one legal text colour. The other combination fails WCAG AA.

Ink text on: `--acid`, `--bubble`, `--aqua`, `--lemon`, `--flare`, `--paper`
Paper text on: `--ink`, `--electric`, `--violet`

`--flare` with paper text is legal only for display type at 32px or larger.
`--smoke` on `--paper` is legal for large text and disabled states, never body copy.

Components take a `SurfaceKey` from `src/lib/shared/palette.ts` and derive their text colour. **A component never takes a raw colour string.** This makes an illegal pairing impossible to express, which is the whole point.

## Structure

Borders are `3px solid var(--ink)`. Shadows are hard, never blurred, never coloured. `border-radius` is `0` everywhere except designated pills — tags, filter chips, the availability badge. Spacing comes from the 4px scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192.

Two font families plus mono. Archivo Black for display, Space Grotesk for body, JetBrains Mono for labels and codes. No third family.

## Interaction

Hover is **shadow travel**, not colour change: shadow shrinks, element translates toward it, pressed state flattens it entirely.

Every interactive element has a visible focus ring, a 44×44 minimum hit area, and works by keyboard. Focus is never removed and never replaced by a shadow alone.

## Motion

Reveal with `clip-path` wipes, not fades. Stagger 60ms, max 6 items. Nothing over 500ms on an interaction.

Everything dies under `prefers-reduced-motion: reduce`, including JS-driven marquees — a CSS-only fix does not stop an infinite animation clipped to 0.01ms.

## The styleguide route

`/styleguide` is built in Phase 2 before any real page. It renders every token, every primitive in every variant, and every surface pairing with its computed contrast ratio. It is `noindex`, excluded from the sitemap, and never deleted — it is where every visual audit starts.
