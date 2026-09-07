import { type HTMLAttributes, type ReactNode } from "react";
import { type SurfaceKey, SURFACES } from "@/lib/shared/palette";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  surface?: SurfaceKey;
  shadow?: "none" | "sm" | "md" | "lg";
  interactive?: boolean;
  children: ReactNode;
}

export function Card({
  surface = "paper",
  shadow = "md",
  interactive = false,
  children,
  ...props
}: CardProps) {
  const s = SURFACES[surface] ?? SURFACES.paper;

  const shadowValue =
    shadow === "none"
      ? "none"
      : shadow === "sm"
      ? "var(--shadow-sm)"
      : shadow === "lg"
      ? "var(--shadow-lg)"
      : "var(--shadow-md)";

  return (
    <div
      style={{
        backgroundColor: s.bg,
        color: s.fg,
        border: "var(--border)",
        boxShadow: interactive ? undefined : shadowValue,
      }}
      className={`p-6 relative ${interactive ? "shadow-travel cursor-pointer" : ""}`}
      {...props}
    >
      {children}
    </div>
  );
}
