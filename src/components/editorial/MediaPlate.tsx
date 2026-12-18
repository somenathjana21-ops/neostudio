"use client";

import { useState } from "react";
import Image from "next/image";
import { getAspectStrategy } from "@/lib/editorial/format";

interface MediaPlateProps {
  src?: string | null;
  alt: string;
  /** Shown on the typographic fallback plate when src is missing/broken. */
  title?: string;
  meta?: string;
  width?: number | null;
  height?: number | null;
  /** Force matted contain rendering (default for unknown/portrait aspects). */
  contained?: boolean;
  /** Force edge-to-edge object-cover framing (for full-bleed architectural frames). */
  cover?: boolean;
  /** Dark mat (for obsidian/cobalt surfaces) instead of stone. */
  dark?: boolean;
  /** Use the live /work surface tokens so polarity changes need no remount. */
  surface?: "editorial" | "work";
  /** Preload when the plate is known to be above the fold. */
  preload?: boolean;
  /** Load immediately when the plate mounts outside the normal page flow. */
  eager?: boolean;
  /** Override fetchPriority; defaults to "high" only when preload is true. */
  fetchPriority?: "high" | "low" | "auto";
  sizes?: string;
  /** Force the slot aspect (e.g. "4 / 3" grid, "16 / 10" hero) instead of natural. */
  slotAspect?: string;
  /** Layout-only (width/margin). Never override colour/border here. */
  className?: string;
}

export function MediaPlate({
  src,
  alt,
  title,
  meta,
  width,
  height,
  contained = false,
  cover = false,
  dark = false,
  surface = "editorial",
  preload = false,
  eager = false,
  fetchPriority,
  sizes = "(max-width: 768px) 100vw, 50vw",
  slotAspect,
  className = "",
}: MediaPlateProps) {
  const [failed, setFailed] = useState(false);
  const aspect = getAspectStrategy(width, height);
  const knownRatio = aspect.kind === "known" ? aspect.ratio : null;
  const useContain = cover ? false : contained || knownRatio === null || knownRatio < 1;

  return (
    <div
      className={`relative overflow-hidden ${
        surface === "work"
          ? "bg-[var(--work-surface)] text-[var(--work-fg)]"
          : dark
            ? "bg-ed-charcoal text-ed-paper"
            : "bg-ed-stone text-ed-ink"
      } ${className}`}
      style={{
        aspectRatio: slotAspect ?? (knownRatio ? `${width} / ${height}` : "4 / 3"),
      }}
    >
      {src && !failed ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          preload={preload}
          loading={eager ? "eager" : undefined}
          fetchPriority={fetchPriority ?? (preload ? "high" : undefined)}
          onError={() => setFailed(true)}
          className={useContain ? "object-contain" : "object-cover"}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center">
          <span className="font-ed-serif text-2xl italic leading-tight">
            {title ?? alt}
          </span>
          {meta && (
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] opacity-70">
              {meta}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
