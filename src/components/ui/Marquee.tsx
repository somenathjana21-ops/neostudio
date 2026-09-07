"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { type SurfaceKey, SURFACES } from "@/lib/shared/palette";

function subscribeReducedMotion(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

export function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );
}

interface MarqueeProps {
  items: ReactNode[];
  speed?: number;
  surface?: SurfaceKey;
  reverse?: boolean;
}

export function Marquee({
  items,
  speed = 25,
  surface = "acid",
  reverse = false,
}: MarqueeProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const s = SURFACES[surface] ?? SURFACES.acid;

  return (
    <div
      aria-hidden="true"
      style={{
        backgroundColor: s.bg,
        color: s.fg,
        borderTop: "var(--border)",
        borderBottom: "var(--border)",
      }}
      className="w-full overflow-hidden select-none pointer-events-none py-3 relative"
    >
      <div
        className="flex min-w-full shrink-0 gap-8 whitespace-nowrap"
        style={{
          animation: prefersReducedMotion
            ? "none"
            : `marquee ${speed}s linear infinite ${reverse ? "reverse" : "normal"}`,
        }}
      >
        {[...items, ...items, ...items, ...items].map((item, index) => (
          <div
            key={index}
            className="flex items-center gap-6 font-mono text-sm uppercase font-bold tracking-widest"
          >
            <span>{item}</span>
            <span aria-hidden="true">{"///"}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
