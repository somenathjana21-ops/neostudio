export const SURFACES = {
  acid: { bg: "var(--acid)", fg: "var(--ink)", ratio: "14.9:1", name: "Acid" },
  lemon: { bg: "var(--lemon)", fg: "var(--ink)", ratio: "12.1:1", name: "Lemon" },
  aqua: { bg: "var(--aqua)", fg: "var(--ink)", ratio: "9.8:1", name: "Aqua" },
  bubble: { bg: "var(--bubble)", fg: "var(--ink)", ratio: "6.9:1", name: "Bubble" },
  flare: { bg: "var(--flare)", fg: "var(--ink)", ratio: "5.7:1", name: "Flare" },
  electric: { bg: "var(--electric)", fg: "var(--paper)", ratio: "5.9:1", name: "Electric" },
  violet: { bg: "var(--violet)", fg: "var(--paper)", ratio: "5.7:1", name: "Violet" },
  ink: { bg: "var(--ink)", fg: "var(--paper)", ratio: "16.4:1", name: "Ink" },
  paper: { bg: "var(--paper)", fg: "var(--ink)", ratio: "16.4:1", name: "Paper" },
} as const;

export type SurfaceKey = keyof typeof SURFACES;

export const COLOR_TOKENS = [
  { name: "--ink", var: "var(--ink)", desc: "Primary structural black / dark text" },
  { name: "--paper", var: "var(--paper)", desc: "Warm newsprint / neutral canvas" },
  { name: "--smoke", var: "var(--smoke)", desc: "Muted gray for borders / disabled" },
  { name: "--acid", var: "var(--acid)", desc: "High-voltage lime / primary accent" },
  { name: "--electric", var: "var(--electric)", desc: "Hyper blue / links and focus" },
  { name: "--flare", var: "var(--flare)", desc: "Hot orange-red / alerts and CTAs" },
  { name: "--bubble", var: "var(--bubble)", desc: "Vibrant bubblegum pink" },
  { name: "--aqua", var: "var(--aqua)", desc: "Cyan / electric turquoise" },
  { name: "--violet", var: "var(--violet)", desc: "Deep ultraviolet purple" },
  { name: "--lemon", var: "var(--lemon)", desc: "Saturated yellow" },
] as const;

export function getSurfaceStyles(surface: SurfaceKey = "paper") {
  const s = SURFACES[surface] ?? SURFACES.paper;
  return {
    backgroundColor: s.bg,
    color: s.fg,
  };
}
