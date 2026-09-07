import { type ReactNode } from "react";
import { type SurfaceKey, SURFACES } from "@/lib/shared/palette";

interface StickerProps {
  children: ReactNode;
  rotation?: number;
  surface?: SurfaceKey;
  pill?: boolean;
}

export function Sticker({
  children,
  rotation = -8,
  surface = "acid",
  pill = false,
}: StickerProps) {
  const s = SURFACES[surface] ?? SURFACES.acid;

  return (
    <span
      aria-hidden="true"
      style={{
        backgroundColor: s.bg,
        color: s.fg,
        transform: `rotate(${rotation}deg)`,
        border: "var(--border)",
        boxShadow: "var(--shadow-sm)",
        borderRadius: pill ? "var(--radius-pill)" : "var(--radius-none)",
      }}
      className="inline-block px-3 py-1 font-mono text-xs uppercase font-bold tracking-widest select-none pointer-events-none"
    >
      {children}
    </span>
  );
}
