import { type HTMLAttributes, type ReactNode } from "react";
import { type SurfaceKey, SURFACES } from "@/lib/shared/palette";

export interface TagProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  surface?: SurfaceKey;
  pill?: boolean;
  size?: "sm" | "md";
  interactive?: boolean;
  active?: boolean;
}

export function Tag({
  children,
  surface = "paper",
  pill = true,
  size = "md",
  interactive = false,
  active = false,
  ...props
}: TagProps) {
  const chosenSurface = active ? "acid" : surface;
  const s = SURFACES[chosenSurface] ?? SURFACES.paper;

  const sizeClass = size === "sm" ? "px-2.5 py-0.5 text-xs" : "px-3.5 py-1.5 text-xs";

  return (
    <span
      style={{
        backgroundColor: s.bg,
        color: s.fg,
        border: "var(--border)",
        borderRadius: pill ? "var(--radius-pill)" : "var(--radius-none)",
        boxShadow: interactive ? "var(--shadow-sm)" : "none",
      }}
      className={`inline-flex items-center gap-1.5 font-mono uppercase font-bold tracking-wider select-none ${sizeClass} ${
        interactive ? "cursor-pointer transition-transform hover:-translate-y-0.5" : ""
      }`}
      {...props}
    >
      {children}
    </span>
  );
}
