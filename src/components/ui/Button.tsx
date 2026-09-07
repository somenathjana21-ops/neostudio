import { type ButtonHTMLAttributes, type ReactNode, forwardRef } from "react";
import { type SurfaceKey, SURFACES } from "@/lib/shared/palette";

export type ButtonVariant = "solid" | "outline" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  surface?: SurfaceKey;
  children: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "solid",
    size = "md",
    surface = "acid",
    children,
    disabled = false,
    ...props
  },
  ref
) {
  const s = SURFACES[surface] ?? SURFACES.acid;

  const sizeStyles = {
    sm: "px-3 py-2 text-xs min-h-[44px] min-w-[44px]",
    md: "px-5 py-3 text-sm min-h-[44px] min-w-[44px]",
    lg: "px-8 py-4 text-base min-h-[52px] min-w-[52px]",
  }[size];

  const getVariantStyles = () => {
    if (disabled) {
      return {
        backgroundColor: "var(--smoke)",
        color: "var(--paper)",
        border: "var(--border)",
        boxShadow: "none",
        cursor: "not-allowed",
        opacity: 0.7,
      };
    }

    if (variant === "solid") {
      return {
        backgroundColor: s.bg,
        color: s.fg,
        border: "var(--border)",
      };
    }

    if (variant === "outline") {
      return {
        backgroundColor: "transparent",
        color: "var(--ink)",
        border: "var(--border)",
      };
    }

    // ghost
    return {
      backgroundColor: "transparent",
      color: "var(--ink)",
      border: "3px solid transparent",
      boxShadow: "none",
    };
  };

  const isInteractive = !disabled && variant !== "ghost";

  return (
    <button
      ref={ref}
      disabled={disabled}
      style={getVariantStyles()}
      className={`inline-flex items-center justify-center font-mono uppercase font-bold tracking-wider select-none cursor-pointer ${
        isInteractive ? "shadow-travel" : ""
      } ${sizeStyles} transition-colors`}
      {...props}
    >
      {children}
    </button>
  );
});
