"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";

export interface MobileMenuItem {
  href: string;
  label: string;
  meta: string;
}

interface MobileScrollMenuProps {
  items: MobileMenuItem[];
  activeIndex: number;
  onNavigate: () => void;
}

/**
 * Scroll-snap vertical wheel menu for mobile: the item closest to the vertical
 * center is enlarged and crisp while neighbouring items smoothly scale down and
 * fade out. Respects prefers-reduced-motion.
 */
export function MobileScrollMenu({
  items,
  activeIndex,
  onNavigate,
}: MobileScrollMenuProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);
  const [centeredIndex, setCenteredIndex] = useState(Math.max(0, activeIndex));
  const [prefersReduced, setPrefersReduced] = useState(false);

  const applyWheelTransforms = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const containerRect = scroller.getBoundingClientRect();
    const centerY = containerRect.top + containerRect.height / 2;
    const maxDist = Math.max(160, containerRect.height * 0.44);

    let closestIdx = 0;
    let closestDist = Number.POSITIVE_INFINITY;

    itemRefs.current.forEach((el, idx) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const itemCenterY = rect.top + rect.height / 2;
      const signed = itemCenterY - centerY;
      const absDist = Math.abs(signed);

      if (absDist < closestDist) {
        closestDist = absDist;
        closestIdx = idx;
      }

      if (prefersReduced) {
        el.style.transform = "";
        el.style.opacity = "";
        return;
      }

      const t = Math.min(1, absDist / maxDist);
      const scale = 1 - t * 0.34; // 1.0 centered -> 0.66 at edges
      const opacity = 1 - t * 0.72; // 1.0 centered -> 0.28 at edges
      const shiftY = -signed * 0.06;

      el.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
      el.style.opacity = opacity.toFixed(3);
    });

    setCenteredIndex((prev) => (prev === closestIdx ? prev : closestIdx));
  }, [prefersReduced]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Scroll the current route's item into center immediately when opened.
  useEffect(() => {
    const target = itemRefs.current[Math.max(0, activeIndex)];
    const scroller = scrollerRef.current;
    if (target && scroller) {
      const offset =
        target.offsetTop - (scroller.clientHeight - target.offsetHeight) / 2;
      scroller.scrollTop = Math.max(0, offset);
    }
    const id = window.requestAnimationFrame(applyWheelTransforms);
    return () => window.cancelAnimationFrame(id);
  }, [activeIndex, applyWheelTransforms]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const onScroll = () => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        applyWheelTransforms();
      });
    };

    const onResize = () => applyWheelTransforms();

    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      scroller.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, [applyWheelTransforms]);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      {/* Subtle horizontal focal frame marking the active selection band */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 z-0 h-[84px] -translate-y-1/2 border-y border-ed-hairline-dark"
      />

      <div
        ref={scrollerRef}
        className="relative z-10 flex-1 overflow-y-auto snap-y snap-mandatory overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <nav aria-label="Menu" className="flex flex-col items-stretch py-[28vh]">
          {items.map((link, index) => {
            const isCentered = index === centeredIndex;
            return (
              <Link
                key={link.href}
                ref={(node) => {
                  itemRefs.current[index] = node;
                }}
                href={link.href}
                onClick={onNavigate}
                aria-current={index === activeIndex ? "page" : undefined}
                className="group flex min-h-[76px] snap-center items-baseline justify-between gap-4 py-3 origin-left will-change-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
              >
                <span
                  className={`text-[clamp(2.3rem,11vw,3.75rem)] font-medium leading-[1.0] tracking-[-0.045em] transition-colors ${
                    isCentered ? "text-ed-paper" : "text-ed-paper-muted"
                  }`}
                >
                  {link.label}
                </span>
                <span
                  className={`shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] tabular-nums transition-colors ${
                    isCentered ? "text-ed-acid" : "text-ed-paper-muted"
                  }`}
                >
                  {link.meta}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Top and bottom soft edge fades */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-20 bg-gradient-to-b from-ed-obsidian to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-20 bg-gradient-to-t from-ed-obsidian to-transparent"
      />
    </div>
  );
}
