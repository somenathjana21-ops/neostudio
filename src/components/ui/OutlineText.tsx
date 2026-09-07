import { type ReactNode } from "react";

interface OutlineTextProps {
  children: ReactNode;
  strokeWidth?: number;
  className?: string;
  as?: "span" | "div" | "h1" | "h2" | "h3" | "p";
}

export function OutlineText({
  children,
  strokeWidth = 3,
  className = "",
  as: Component = "span",
}: OutlineTextProps) {
  return (
    <Component
      style={{
        WebkitTextStroke: `${strokeWidth}px var(--ink)`,
        color: "transparent",
      }}
      className={`select-none ${className}`}
    >
      {children}
    </Component>
  );
}
