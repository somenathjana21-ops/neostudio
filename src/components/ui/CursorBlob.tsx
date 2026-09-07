"use client";

import { useEffect, useState } from "react";

export function CursorBlob() {
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const hasFinePointer = window.matchMedia("(pointer: fine)").matches;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!hasFinePointer || prefersReducedMotion) {
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  if (!position) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        transform: `translate3d(${position.x - 24}px, ${position.y - 24}px, 0)`,
        backgroundColor: "var(--acid)",
        mixBlendMode: "difference",
      }}
      className="fixed top-0 left-0 w-12 h-12 rounded-full pointer-events-none z-50 select-none transition-transform duration-75 ease-out"
    />
  );
}
