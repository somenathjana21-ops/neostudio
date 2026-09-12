import { type ButtonHTMLAttributes, type ReactNode, forwardRef } from "react";
import Link from "next/link";
import { type SurfaceKey, SURFACES } from "@/lib/shared/palette";

export type ButtonVariant = "solid" | "outline" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  surface?: SurfaceKey;
  children: ReactNode;
  href?: string;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "solid",
    size = "md",
    surface = "acid",
    children,
    disabled = false,
    href,
    className = "",
    style,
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
        ...style,
      };
    }

    if (variant === "solid") {
      return {
        backgroundColor: s.bg,
        color: s.fg,
        border: "var(--border)",
        ...style,
      };
    }

    if (variant === "outline") {
      return {
        backgroundColor: "transparent",
        color: "var(--ink)",
        border: "var(--border)",
        ...style,
      };
    }

    // ghost
    return {
      backgroundColor: "transparent",
      color: "var(--ink)",
      border: "3px solid transparent",
      boxShadow: "none",
      ...style,
    };
  };

  const isInteractive = !disabled && variant !== "ghost";
  const combinedClasses = `inline-flex items-center justify-center font-mono uppercase font-bold tracking-wider select-none cursor-pointer ${
    isInteractive ? "shadow-travel" : ""
  } ${sizeStyles} transition-colors ${className}`.trim();

  if (href) {
    return (
      <Link
        href={href}
        style={getVariantStyles()}
        className={combinedClasses}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      ref={ref}
      disabled={disabled}
      style={getVariantStyles()}
      className={combinedClasses}
      {...props}
    >
      {children}
    </button>
  );
});
