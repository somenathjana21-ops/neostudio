# 02 — Design Tokens

> **Scope amendment (2026-12-18, user-approved overhaul):** The token vocabulary below (`--ink`, `--acid`, …; Archivo Black/Space Grotesk/JetBrains Mono; hard shadows) remains the **closed vocabulary for `/panel`, `/login`, `/styleguide` and error pages** — unchanged, no raw hex outside `globals.css`. The **public** site uses an additional namespaced editorial vocabulary (`--color-ed-*` in `src/app/globals.css`, typed in `src/lib/editorial/tokens.ts`, Instrument Serif loaded only in `(public)/layout.tsx`) defined in `docs/DESIGN-OVERHAUL-PLAN.md` §5–6. Public components must not use brutalist tokens except transiently in not-yet-migrated sections; panel components must never use `ed-*` tokens. Archivo Black stays loaded in the root layout until public migration completes (Phase 6), then moves to panel-zone layouts only.

The closed vocabulary. `01-ART-DIRECTION.md` says how to compose with it. No component file contains a raw hex value, a raw pixel shadow, or a font name.

## Palette

```css
:root {
  --ink:      #0B0B0B;
  --paper:    #F2EFE4;
  --smoke:    #8A8A82;

  --acid:     #C9F227;
  --electric: #2B4BFF;
  --flare:    #FF4A1C;
  --bubble:   #FF64A5;
  --aqua:     #14CFC4;
  --violet:   #7A3CF0;
  --lemon:    #FFD400;
}
```

### Legal pairings

| Surface | Text | Ratio |
|---|---|---|
| `--acid` | `--ink` | 14.9:1 |
| `--lemon` | `--ink` | 12.1:1 |
| `--aqua` | `--ink` | 9.8:1 |
| `--bubble` | `--ink` | 6.9:1 |
| `--flare` | `--ink` | 5.7:1 |
| `--paper` | `--ink` | 16.4:1 |
| `--ink` | `--paper` | 16.4:1 |
| `--electric` | `--paper` | 5.9:1 |
| `--violet` | `--paper` | 5.7:1 |

`--flare` with `--paper` text is 3.4:1 — display type at 32px or larger only. `--smoke` on `--paper` is 3.1:1 — large text and disabled states only, never body copy.

Make illegal pairings unrepresentable:

```ts
// src/lib/shared/palette.ts
export const SURFACES = {
  acid:     { bg: "var(--acid)",     fg: "var(--ink)" },
  lemon:    { bg: "var(--lemon)",    fg: "var(--ink)" },
  aqua:     { bg: "var(--aqua)",     fg: "var(--ink)" },
  bubble:   { bg: "var(--bubble)",   fg: "var(--ink)" },
  flare:    { bg: "var(--flare)",    fg: "var(--ink)" },
  electric: { bg: "var(--electric)", fg: "var(--paper)" },
  violet:   { bg: "var(--violet)",   fg: "var(--paper)" },
  ink:      { bg: "var(--ink)",      fg: "var(--paper)" },
  paper:    { bg: "var(--paper)",    fg: "var(--ink)" },
} as const;
export type SurfaceKey = keyof typeof SURFACES;
```

Every component that takes a colour takes a `SurfaceKey`.

### Assignment

Acid is the signature — primary CTA, active nav, one hero highlight per page. Electric for links and focus. Flare for section breaks and the closing CTA. Bubble, aqua, violet, lemon rotate as per-project accents so the work index reads as a colour grid. Never more than three brand colours in one viewport.

## Type

```css
--font-display: "Archivo Black", system-ui, sans-serif;
--font-body:    "Space Grotesk", system-ui, sans-serif;
--font-mono:    "JetBrains Mono", ui-monospace, monospace;
```

Loaded with `next/font/google`, `display: "swap"`, exposed as CSS variables on `<html>`. All three are open-licensed.

Scale is in `01-ART-DIRECTION.md` §4. The important number: `display-hero` is `clamp(4rem, 14vw, 13rem)` with `line-height: 0.82`. Anything smaller loses the whole design.

## Structure

```css
--border:       3px solid var(--ink);
--border-thick: 5px solid var(--ink);

--shadow-sm: 3px 3px 0 var(--ink);
--shadow-md: 6px 6px 0 var(--ink);
--shadow-lg: 10px 10px 0 var(--ink);

--radius-none: 0;
--radius-pill: 999px;

--ring: 3px solid var(--electric);
--ring-offset: 3px;

--dur-fast: 120ms;
--dur-base: 200ms;
--dur-slow: 320ms;
--ease: cubic-bezier(0.2, 0.8, 0.2, 1);
```

Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192. Nothing between.

Grid: 12 columns, 24px gutter, 1440px max, 24px page padding (16px under 768px). Full-bleed sections escape the container entirely.

## Interaction states

```
rest    box-shadow: var(--shadow-md);  transform: translate(0,0)
hover   box-shadow: var(--shadow-sm);  transform: translate(3px,3px)
active  box-shadow: none;              transform: translate(6px,6px)
focus   outline: var(--ring); outline-offset: var(--ring-offset)
```

## Reduced motion

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Marquees need a JS check as well — `matchMedia("(prefers-reduced-motion: reduce)").matches` sets them static. An infinite CSS animation clipped to 0.01ms still repaints.

## Motif primitives

Built once in `components/ui/`, reused everywhere, all `aria-hidden` and keyboard-unreachable: `Sticker` (rotated label with border and hard shadow), `Marquee`, `Barcode` (CSS bar pattern), `HalftoneBlock` (radial-gradient dot field), `TapeStrip`, `CursorBlob` (acid, `mix-blend-mode: difference`, hero only), `NoiseOverlay` (SVG grain, opacity ≤ 0.06), `OutlineText` (`-webkit-text-stroke`, transparent fill).

## Primitives

`Button` (solid / outline / ghost), `Card`, `Tag`, `Field`, `Textarea`, `Select`, `Toggle`, `Modal` (focus trap, Esc, focus return), `Toast`, `Tabs`, `Avatar`, `Skeleton`, `EmptyState`, `ErrorState`.

Each takes `surface?: SurfaceKey` and derives its text colour. None accepts a `className` that could override colour or border.
