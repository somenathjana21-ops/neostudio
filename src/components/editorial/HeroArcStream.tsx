"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import type { EditorialProjectView } from "@/lib/server/editorialProjects";
import { parseItalicEmphasis } from "@/lib/editorial/format";
import { MediaPlate } from "./MediaPlate";
import { ProjectLinkCard } from "./ProjectLinkCard";

interface HeroArcStreamProps {
  /** Headline copy; `*word*` markers render as italic serif focal words. */
  headline: string;
  subcopy: string;
  metaLabel?: string;
  /** Plates for the arc, in deck order. */
  projects: EditorialProjectView[];
}

/** Half of the terminal plate width (Tailwind sets the full width via class). */
const PLATE_HALF_WIDTH = "min(7.5vw, 115px)";

function smoothstep(t: number) {
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

interface ArcPlateProps {
  project: EditorialProjectView;
  index: number;
  total: number;
  progress: MotionValue<number>;
  preload: boolean;
}

/**
 * One plate of the arc. Terminal geometry (the composed row parked in the band
 * below the headline) is fixed CSS/inline positioning; the MotionValue transform
 * only expresses the delta from the fanned cluster to that row, and is
 * neutralised on mobile/reduced-motion by `.ed-hero-plate-motion` in globals.css.
 */
function ArcPlate({ project, index, total, progress, preload }: ArcPlateProps) {
  const center = (total - 1) / 2;
  const offset = index - center;
  const spreadStep = Math.min(17, 88 / Math.max(total, 1));
  const left = 50 + offset * spreadStep;

  const x = useTransform(progress, (v) => {
    const s = smoothstep(v);
    return `${(offset * lerp(3.2, 0, s)).toFixed(3)}vw`;
  });
  const y = useTransform(progress, (v) => {
    const s = smoothstep(v);
    const dy = lerp(38, 0, s) - Math.sin(s * Math.PI) * 26;
    return `${dy.toFixed(1)}px`;
  });
  const scale = useTransform(progress, (v) => lerp(1.06, 1, smoothstep(v)));
  const rotate = useTransform(progress, (v) => offset * lerp(2.4, 0, smoothstep(v)));

  return (
    <motion.div
      className="ed-hero-plate-motion w-[72vw] max-w-[340px] shrink-0 snap-center md:absolute md:top-6 md:w-[min(15vw,230px)] md:max-w-none"
      style={{
        left: `calc(${left.toFixed(2)}% - ${PLATE_HALF_WIDTH})`,
        zIndex: index + 1,
        x,
        y,
        scale,
        rotate,
      }}
    >
      <ProjectLinkCard
        project={project}
        className="group block overflow-hidden rounded-md bg-ed-stone text-ed-ink shadow-ed-ambient focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-cobalt"
      >
        <MediaPlate
          src={project.coverUrl}
          alt={project.coverAlt}
          title={project.title}
          meta={project.year ?? undefined}
          width={project.coverWidth}
          height={project.coverHeight}
          slotAspect="4 / 3"
          contained
          preload={preload}
          sizes="(max-width: 767px) 72vw, 230px"
        />
        <span className="flex items-center justify-between gap-2 px-3 py-2.5">
          <span className="truncate font-ed-serif text-sm leading-tight">
            {project.title}
          </span>
          <span className="shrink-0 font-mono text-[10px] tabular-nums text-ed-ink-muted">
            {project.year ?? ""}
          </span>
        </span>
      </ProjectLinkCard>
    </motion.div>
  );
}

/**
 * Paper serif hero. Desktop: sticky 100svh stage inside a 200vh track; plates
 * fan from a cluster to a wide row parked below the headline band (Phase 0
 * correction — plates never cross the H1 at rest). Mobile: static stack +
 * horizontal scroll-snap strip. Reduced-motion: un-pinned composed row.
 * The H1 is server-rendered text and visible without JS.
 */
export function HeroArcStream({ headline, subcopy, metaLabel, projects }: HeroArcStreamProps) {
  const trackRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const segments = parseItalicEmphasis(headline);
  const total = projects.length;

  return (
    <section
      ref={trackRef}
      className="ed-hero-track bg-ed-paper text-ed-ink"
      aria-label="Introduction"
    >
      <div className="ed-hero-stage">
        <div className="mx-auto flex h-full max-w-[1440px] flex-col px-4 pt-24 sm:px-8 md:justify-between md:pt-0">
          {/* Headline band — the plate band never overlaps this region */}
          <div className="md:pt-[10vh]">
            {metaLabel && metaLabel.trim().length > 0 && (
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted">
                {metaLabel}
              </p>
            )}
            <h1 className="mt-4 max-w-[16ch] font-ed-serif text-[clamp(3.25rem,8.2vw,7.75rem)] leading-[0.94]">
              {segments.map((segment, i) =>
                segment.italic ? (
                  <em key={i} className="italic">
                    {segment.text}
                  </em>
                ) : (
                  <span key={i}>{segment.text}</span>
                ),
              )}
            </h1>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
              <p className="max-w-[52ch] text-base leading-relaxed text-ed-ink-muted sm:text-lg">
                {subcopy}
              </p>
              {total >= 3 && (
                <a
                  href="#spatial-gallery"
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border border-ed-hairline-light px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink transition-colors hover:border-ed-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-cobalt"
                >
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-ed-cobalt" />
                  Enter 3D gallery ↓
                </a>
              )}
            </div>
          </div>

          {/* Plate band — composed row on paper, scroll-snap strip on mobile */}
          {total > 0 && (
            <div className="ed-hero-band mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-8 md:mt-0 md:snap-none md:overflow-visible md:px-0 md:pb-0">
              {projects.map((project, i) => (
                <ArcPlate
                  key={project.id}
                  project={project}
                  index={i}
                  total={total}
                  progress={scrollYProgress}
                  preload={i === 0}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}