"use client";

import { useRef, Fragment } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";

interface AurenScrollStatementProps {
  statement: string;
  leftMarker?: string;
  rightMarker?: string;
}

function ScrubWord({
  word,
  index,
  total,
  progress,
}: {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const start = index / Math.max(total, 1);
  const end = Math.min(1, start + 1.4 / Math.max(total, 1));
  const opacity = useTransform(progress, [start, end], [0.28, 1]);

  return (
    <Fragment>
      <motion.span
        style={{ opacity }}
        className="auren-scrub-word inline text-ed-ink will-change-[opacity]"
      >
        {word}
      </motion.span>
      {index < total - 1 ? " " : null}
    </Fragment>
  );
}

/**
 * Auren scroll-scrubbed editorial mission statement: generous alabaster
 * breathing room, centered display text flanked by tiny edge markers, with
 * words progressively sharpening from soft stone grey to crisp ink on scroll.
 */
export function AurenScrollStatement({
  statement,
  leftMarker = "·",
  rightMarker = "·",
}: AurenScrollStatementProps) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 82%", "center 42%"],
  });

  const words = statement.trim().split(/\s+/).filter(Boolean);

  return (
    <section
      ref={ref}
      aria-label="Studio statement"
      className="bg-ed-paper py-24 text-ed-ink sm:py-32 lg:py-44"
    >
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <span
          aria-hidden="true"
          className="hidden select-none whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.14em] text-ed-ink-muted md:inline-block"
        >
          {leftMarker}
        </span>

        <p className="mx-auto max-w-[28ch] text-center font-ed-sans text-[clamp(1.65rem,3.3vw,2.85rem)] font-medium leading-[1.16] tracking-[-0.032em] text-ed-ink">
          {words.map((word, index) => (
            <ScrubWord
              key={`${word}-${index}`}
              word={word}
              index={index}
              total={words.length}
              progress={scrollYProgress}
            />
          ))}
        </p>

        <span
          aria-hidden="true"
          className="hidden select-none whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.14em] text-ed-ink-muted md:inline-block"
        >
          {rightMarker}
        </span>
      </div>
    </section>
  );
}
