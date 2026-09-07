"use client";

import { useState } from "react";
import Image from "next/image";
import { type SurfaceKey, SURFACES } from "@/lib/shared/palette";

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
        <Image
          src={src}
          alt={alt}
          fill
          sizes={`${sizePx}px`}
          className="object-cover"
          onError={() => setError(true)}
        />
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
