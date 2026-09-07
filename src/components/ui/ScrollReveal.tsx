"use client";

import React, { useEffect, useRef, useState, type ReactNode } from "react";
import { usePrefersReducedMotion } from "./Marquee";

interface ScrollRevealProps {
  children: ReactNode;
  staggerIndex?: number;
  className?: string;
}

/**
 * ScrollReveal: clip-path wipe from the left over 320ms (never a fade).
 * Respects prefers-reduced-motion: instantly revealed with zero transition.
 */
export function ScrollReveal({
  children,
  staggerIndex = 0,
  className = "",
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) return;

    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(node);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  // Delay capped at 6 items x 60ms = 360ms per art direction specs
  const delay = Math.min(staggerIndex, 6) * 60;

  return (
    <div
      ref={ref}
      style={{
        clipPath: isVisible
          ? "polygon(0 0, 100% 0, 100% 100%, 0 100%)"
          : "polygon(0 0, 0 0, 0 100%, 0 100%)",
        transition: `clip-path var(--dur-slow) var(--ease) ${delay}ms`,
      }}
      className={className}
    >
      {children}
    </div>
  );
}
