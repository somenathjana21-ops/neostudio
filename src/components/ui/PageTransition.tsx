"use client";

import React, { type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { usePrefersReducedMotion } from "./Marquee";

interface PageTransitionProps {
  children: ReactNode;
}

export function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname();
  const prefersReducedMotion = usePrefersReducedMotion();

  if (prefersReducedMotion) {
    return <div className="flex-1 flex flex-col">{children}</div>;
  }

  return (
    <div key={pathname} className="relative flex-1 flex flex-col">
      {/* Mechanical Acid Panel Wipe */}
      <div
        aria-hidden="true"
        className="fixed inset-y-0 left-0 w-full pointer-events-none z-50 select-none bg-acid border-r-3 border-ink animate-page-wipe"
      />
      {children}
    </div>
  );
}
