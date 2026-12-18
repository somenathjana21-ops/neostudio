"use client";

import { useState } from "react";
import Image from "next/image";
import { type SurfaceKey, SURFACES } from "@/lib/shared/palette";

// next/image rejects unconfigured remote hosts at render; user-supplied
// avatar URLs can be any host, so only local and Supabase sources use it.
function isOptimizableSrc(src: string): boolean {
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  try {
    return new URL(src).hostname.endsWith(".supabase.co");
  } catch {
    return false;
  }
}

export interface AvatarProps {
  src?: string | null;
  alt: string;
  name?: string;
  size?: "sm" | "md" | "lg";
  surface?: SurfaceKey;
  shape?: "circle" | "square";
}

export function Avatar({
  src,
  alt,
  name,
  size = "md",
  surface = "acid",
  shape = "circle",
}: AvatarProps) {
  const [error, setError] = useState(false);
  const s = SURFACES[surface] ?? SURFACES.acid;

  const sizePx = size === "sm" ? 36 : size === "lg" ? 80 : 48;
  const initial = (name ?? alt ?? "?").charAt(0).toUpperCase();

  return (
    <div
      style={{
        width: `${sizePx}px`,
        height: `${sizePx}px`,
        backgroundColor: s.bg,
        color: s.fg,
        border: "var(--border)",
        boxShadow: "var(--shadow-sm)",
        borderRadius: shape === "circle" ? "9999px" : "var(--radius-none)",
      }}
      className="relative flex items-center justify-center shrink-0 overflow-hidden font-mono font-bold select-none"
    >
      {src && !error ? (
        isOptimizableSrc(src) ? (
          <Image
            src={src}
            alt={alt}
            fill
            sizes={`${sizePx}px`}
            className="object-cover"
            onError={() => setError(true)}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- external avatar host is user-supplied
          <img
            src={src}
            alt={alt}
            className="absolute inset-0 h-full w-full object-cover"
            onError={() => setError(true)}
          />
        )
      ) : (
        <span
          style={{ fontSize: `${sizePx * 0.45}px` }}
          className="uppercase tracking-tight"
        >
          {initial}
        </span>
      )}
    </div>
  );
}
