"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { usePrefersReducedMotion } from "./Marquee";

interface ScrollRevealProps {
  children: ReactNode;
  staggerIndex?: number;
  className?: string;
}

const emptySubscribe = () => () => {};

function useIsMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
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
  const isMounted = useIsMounted();
  const [isVisible, setIsVisible] = useState(false);
  const [isFullyRevealed, setIsFullyRevealed] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  // Delay capped at 6 items x 60ms = 360ms per art direction specs
  const delay = Math.min(staggerIndex, 6) * 60;

  useEffect(() => {
    if (prefersReducedMotion) {
      const immediateTimer = setTimeout(() => {
        setIsVisible(true);
        setIsFullyRevealed(true);
      }, 0);
      return () => clearTimeout(immediateTimer);
    }

    const node = ref.current;
    if (!node) return;

    // Safety fallback: guaranteed visibility after duration even if observer is throttled or fails
    const fallbackTimer = setTimeout(() => {
      setIsVisible(true);
    }, 450 + delay);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(node);
          clearTimeout(fallbackTimer);
        }
      },
      { threshold: 0, rootMargin: "120px" }
    );

    observer.observe(node);

    return () => {
      clearTimeout(fallbackTimer);
      observer.disconnect();
    };
  }, [prefersReducedMotion, delay]);

  // Once revealed, clear clip-path after animation completes so neo-brutalist offset shadows are unclipped
  useEffect(() => {
    if (isVisible && !isFullyRevealed) {
      const timer = setTimeout(() => {
        setIsFullyRevealed(true);
      }, 350 + delay);
      return () => clearTimeout(timer);
    }
  }, [isVisible, isFullyRevealed, delay]);

  // SSR or reduced motion or fully revealed: completely unclipped
  if (!isMounted || prefersReducedMotion || isFullyRevealed) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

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
