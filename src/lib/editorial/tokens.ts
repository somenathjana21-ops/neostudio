// Editorial (public-site) surface system — mirrors src/lib/shared/palette.ts
// discipline: components take an EditorialSurfaceKey and derive colours;
// illegal pairings are unrepresentable. Values reference the runtime
// --color-ed-* variables defined in globals.css @theme (never raw hex here).
// Ratios verified in docs/DESIGN-OVERHAUL-PLAN.md §5.

export const EDITORIAL_SURFACES = {
  paper: {
    bg: "var(--color-ed-paper)",
    fg: "var(--color-ed-ink)",
    muted: "var(--color-ed-ink-muted)",
  },
  stone: {
    bg: "var(--color-ed-stone)",
    fg: "var(--color-ed-ink)",
    muted: "var(--color-ed-ink-muted)",
  },
  pure: {
    bg: "var(--color-ed-pure)",
    fg: "var(--color-ed-ink)",
    muted: "var(--color-ed-ink-muted)",
  },
  obsidian: {
    bg: "var(--color-ed-obsidian)",
    fg: "var(--color-ed-paper)",
    muted: "var(--color-ed-paper-muted)",
  },
  charcoal: {
    bg: "var(--color-ed-charcoal)",
    fg: "var(--color-ed-paper)",
    muted: "var(--color-ed-paper-muted)",
  },
  cobalt: {
    bg: "var(--color-ed-cobalt)",
    fg: "var(--color-ed-paper)",
    muted: "var(--color-ed-cobalt-muted)",
  },
} as const;

export type EditorialSurfaceKey = keyof typeof EDITORIAL_SURFACES;

export function getEditorialSurface(key: EditorialSurfaceKey = "paper") {
  return EDITORIAL_SURFACES[key];
}

/** Dark surfaces (obsidian/charcoal/cobalt) vs light (paper/stone). */
export function isDarkSurface(key: EditorialSurfaceKey): boolean {
  return key === "obsidian" || key === "charcoal" || key === "cobalt";
}
