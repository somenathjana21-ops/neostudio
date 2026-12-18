import { SURFACES } from "@/lib/shared/palette";

interface ProjectDotProps {
  /** Existing project accent key (SurfaceKey name) or any string. */
  accent?: string | null;
  /** Surface the dot sits on — acid is banned on light, flare needs the dark variant. */
  onDark?: boolean;
  /** Use the live /work polarity for acid/flare contrast swaps. */
  surface?: "editorial" | "work";
  className?: string;
}

/**
 * Per-project colour dot. Decorative (aria-hidden) — the adjacent mono
 * text carries the same information. Acid on light swaps to cobalt;
 * flare on dark swaps to the lightened flare token (WCAG-safe pairings).
 */
export function ProjectDot({
  accent,
  onDark = false,
  surface = "editorial",
  className = "",
}: ProjectDotProps) {
  let bg = onDark ? "var(--color-ed-acid)" : "var(--color-ed-cobalt)";
  if (accent && accent in SURFACES) {
    if (accent === "acid") {
      bg = surface === "work"
        ? "var(--work-dot)"
        : onDark
          ? "var(--color-ed-acid)"
          : "var(--color-ed-cobalt)";
    } else if (accent === "flare") {
      bg = surface === "work"
        ? "var(--work-dot-flare)"
        : onDark
          ? "var(--color-ed-flare-dark)"
          : "var(--color-ed-flare)";
    } else {
      bg = SURFACES[accent as keyof typeof SURFACES].bg;
    }
  }
  return (
    <span
      aria-hidden="true"
      className={`inline-block h-2 w-2 shrink-0 rounded-full ${className}`}
      style={{ backgroundColor: bg }}
    />
  );
}
