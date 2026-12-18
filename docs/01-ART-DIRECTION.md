# 01 — Art Direction

> **Scope amendment (2026-12-18, user-approved overhaul):** This document now governs **only** the private surfaces — `/panel`, `/login`, `/styleguide`, `not-found`/`error`, and the shared `components/ui` primitives they use. The **public** site (`(public)` route group: `/`, `/work`, `/work/[slug]`, `/team`, `/contact`, `/testimonials`) is governed by `docs/DESIGN-OVERHAUL-PLAN.md` ("Editorial Archivist" system: Instrument Serif + Space Grotesk, hairlines, `ed-*` tokens). The banned-layout and look-test rules below (§1, §7) **do not apply to public routes** during/after the overhaul; the replacement public look-test is in the overhaul plan §7. Panel rules (§3 Panel, §6 motion caps) remain in force. Do not mix the two systems on one route.

The design system in `02-DESIGN-TOKENS.md` tells you which colours and sizes are legal. This document tells you how to *compose* with them. Tokens alone produce a correct, forgettable website. This document is the difference.

---

## 1. The failure mode we are designing against

Left alone, an AI builds the same website every time: centred hero, headline around 60px, one-line subtitle, two buttons side by side, then three equal cards in a row, then a footer. Everything padded to `max-w-6xl mx-auto`. Generous even whitespace. Nothing touching anything.

That layout is *competent* and completely invisible. A design collective with an invisible website has failed its only advertisement.

So the following are **banned outright**. Not discouraged — banned.

- A centred hero with a subtitle and two buttons beneath it
- Three equal-width cards in a row, at any breakpoint above 768px
- A section shaped "centred title, centred paragraph, grid of identical items"
- Every section wrapped in the same centred max-width container
- A uniform grid where every cell is the same size and aspect ratio
- Headings under 48px on desktop for any section title
- Evenly distributed whitespace as the only separator between sections
- Rounded corners on cards, soft drop shadows, muted pastel gradients

If a section you have built matches any of these, delete it and rebuild it. Do not adjust it.

---

## 2. The six composition laws

Every full-width section must satisfy **at least four** of these. The hero must satisfy all six.

**1. Scale jump.** Every screen contains one element at least 6× the size of body text. Display type runs `clamp(4rem, 14vw, 13rem)`. Not 48px. Not 72px. Big enough that it feels slightly reckless.

**2. Asymmetry.** Content spans irregular column ranges on the 12-column grid — cols 1–7, then 6–12, then 2–9. Never 1–12 centred twice in a row. The eye should travel diagonally down the page, not straight.

**3. Overlap.** At least one element breaks another's bounding box: a sticker over an image corner, display type over a photograph, a card pulled up over the colour block above it with negative margin. Overlap is what makes a page feel *composed* rather than *stacked*.

**4. Edge tension.** Something runs to the viewport edge or past it. A headline clipped by the right edge. A marquee bleeding both sides. An image flush to the left with zero padding. Padding everything away from the edges is what makes a page feel like a template.

**5. Density contrast.** A dense block — small mono text, a tight list, a spec table — sits next to an open one. Uniform density across a page reads as flat.

**6. Colour block separation.** Sections butt directly against each other and are separated by the colour change itself, not by whitespace. A section on `--ink` sits flush against the next on `--acid`. Zero gap.

---

## 3. Page-by-page composition

### Home — hero
Not a headline. A **poster**.

- Studio name in display caps across three lines, each line treated differently: line 1 solid `--ink`; line 2 sitting inside an `--acid` block with the block clipped tight to the glyphs; line 3 as outline text (`-webkit-text-stroke: 3px var(--ink)`, transparent fill).
- Line 3 deliberately overflows the right viewport edge and is clipped. This is intentional and must survive review.
- A portrait or hero image positioned to overlap the type — type in front on desktop, image behind at 90% opacity.
- A rotated sticker (-8°) reading "AVAILABLE FOR PROJECTS" pinned near the top right.
- Mono label bottom left with the year and location, tiny, tracked out.
- Below the fold edge: a full-bleed marquee on `--acid`, ink text, scrolling the service list.

### Home — remaining sections
- **Manifesto**: a single large paragraph at `body-lg` scale (28–36px, not 16px), with three or four phrases wrapped in `--acid` highlight boxes, exactly like a marker pen over print. Set on `--paper`, offset to cols 3–10, ragged right.
- **Featured work**: four projects in a deliberately uneven arrangement — one large (cols 1–7, 4:3), one tall (cols 8–12, 3:4), two half-height beneath in a 5/7 split. Each carries its own accent colour.
- **Team strip**: horizontal scroll on `--ink`, avatars in circles with hard borders, names in mono beneath.
- **CTA band**: full-bleed `--flare`, display type at maximum scale, one button. Nothing else.

### Work index
Masonry, not a grid. Cells span 1 or 2 columns with varying aspect ratios (1:1, 4:3, 3:4, 16:9) assigned by position, so no two adjacent cells match. Filters sit as a horizontal mono row pinned under the header, pills with hard borders, active state filled with `--acid`.

### Case study
Full-bleed cover at 70vh. Then an asymmetric meta block: title at cols 1–7 in display, metadata in a tight mono list at cols 9–12. Then alternating bands — image full-bleed, text at cols 2–8, image at cols 6–12 with text at cols 1–5, and so on. Never image-left-text-right repeated down the page.

### Panel
Same palette and type, lower intensity. `--paper` background, `--ink` structure, accents only for status and per-client colour. The panel is a workshop, not a poster. It should still be obviously the same studio — same fonts, same borders, same shadow travel — but it must not shout while someone is trying to work in it.

---

## 4. Type as the primary material

Typography carries this design more than colour does.

| Token | Size | Line height | Tracking |
|---|---|---|---|
| `display-hero` | `clamp(4rem, 14vw, 13rem)` | 0.82 | -0.045em |
| `display-xl` | `clamp(3rem, 9vw, 7rem)` | 0.86 | -0.035em |
| `display-lg` | `clamp(2.25rem, 6vw, 4.5rem)` | 0.9 | -0.03em |
| `display-md` | `clamp(1.5rem, 3.5vw, 2.5rem)` | 0.95 | -0.02em |
| `body-lg` | `clamp(1.25rem, 2.2vw, 2rem)` | 1.35 | -0.01em |
| `body` | `1rem` | 1.65 | 0 |
| `label` | `0.75rem` | 1 | 0.14em, uppercase, mono |

Display type is ALL CAPS, tracked tight enough that letters nearly touch. Body copy never exceeds 68 characters per line. The jump from `display-hero` to `label` on the same screen is the point — that ratio is where the drama lives.

---

## 5. Imagery

Raw uploads will not harmonise with this palette. Treat them:

- Project covers get a duotone treatment mapping shadows to `--ink` and highlights to the project's accent, at 85% strength, with the untreated image revealed on hover.
- Every image sits inside a `3px solid var(--ink)` frame with `--shadow-md`.
- A `TapeStrip` crosses one corner of roughly every third image, rotated, semi-transparent.
- A grain overlay (SVG `feTurbulence`, opacity ≤ 0.06) sits over full-bleed colour blocks.
- Images reveal on scroll with a `clip-path` wipe from the left over 320ms — never a fade. Fades read as generic; wipes read as designed.

---

## 6. Motion

Motion should feel mechanical and deliberate, not floaty.

- **Shadow travel** on every hover: shadow shrinks, element translates toward it. Never a colour change.
- **Scroll reveal**: `clip-path` wipe, 60ms stagger, maximum 6 items per group.
- **Marquee**: continuous, direction flips with scroll direction.
- **Cursor blob**: acid circle with `mix-blend-mode: difference`, hero only, pointer devices only.
- **Page transition**: acid panel wipes across, under 320ms.
- **Count-ups** on any number over 100.

Everything above dies under `prefers-reduced-motion: reduce` — including JS-driven marquees, which a CSS-only fix does not stop.

---

## 7. The look test

Every page gets screenshotted at 1440, 768 and 375 during visual QA. For each screenshot, answer these eight questions. **Six or more must be yes**, and questions 1, 2 and 8 must always be yes.

1. Is there one element at least 6× body-text size?
2. Does anything overlap or bleed past an edge?
3. Could I tell this apart from a generic template at a glance?
4. Is the layout asymmetric — is the eye pulled diagonally?
5. Do sections meet through colour change rather than whitespace?
6. Is there a density contrast on screen?
7. Does it look like a design studio made it, not a SaaS dashboard?
8. Would a prospective client stop scrolling within two seconds?

A "no" on 1, 2 or 8 is a rebuild, not a tweak. Record the answers in the walkthrough artifact so a human can check your judgement against the screenshot.
