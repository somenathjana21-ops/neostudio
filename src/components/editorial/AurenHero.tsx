"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import type { EditorialProjectView } from "@/lib/server/editorialProjects";
import { ProjectLinkCard } from "./ProjectLinkCard";
import { MediaPlate } from "./MediaPlate";

interface AurenHeroProps {
  /** Giant display headline spanning the viewport width. */
  title: string;
  /** Concise eyebrow naming what NEOSTUDIO is. */
  eyebrow?: string;
  /** Plain-English 1-sentence value proposition for the 8-second test. */
  positioning?: string;
  /** Up to 5 projects rendered as the abutted skyline ribbon along the bottom edge. */
  projects: EditorialProjectView[];
}

// Varying skyline silhouette heights matching Auren's 5-image bottom ribbon
// (tall, low square, medium-tall, wide low, medium-tall).
const RIBBON_SLOTS = [
  { flex: "md:flex-[1.08]", height: "h-[240px] sm:h-[260px] md:h-[clamp(240px,29vw,390px)]", yShift: -28 },
  { flex: "md:flex-[0.9]", height: "h-[190px] sm:h-[200px] md:h-[clamp(140px,15.5vw,215px)]", yShift: 12 },
  { flex: "md:flex-[1.18]", height: "h-[230px] sm:h-[250px] md:h-[clamp(220px,25vw,340px)]", yShift: -22 },
  { flex: "md:flex-[1.28]", height: "h-[175px] sm:h-[190px] md:h-[clamp(135px,14vw,195px)]", yShift: 16 },
  { flex: "md:flex-[1.0]", height: "h-[220px] sm:h-[240px] md:h-[clamp(210px,23.5vw,320px)]", yShift: -18 },
] as const;

function RibbonPlate({
  project,
  slotIndex,
  progress,
}: {
  project: EditorialProjectView;
  slotIndex: number;
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
}) {
  const slot = RIBBON_SLOTS[slotIndex % RIBBON_SLOTS.length];
  const y = useTransform(progress, [0, 1], [0, slot.yShift]);

  return (
    <motion.div
      style={{ y }}
      className={`auren-parallax relative w-[72vw] max-w-[300px] shrink-0 snap-center md:w-auto md:max-w-none ${slot.flex} ${slot.height}`}
    >
      <ProjectLinkCard
        project={project}
        className="group relative block h-full w-full overflow-hidden bg-ed-stone focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ed-ink"
      >
        <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]">
          <MediaPlate
            src={project.coverUrl}
            alt={project.coverAlt}
            title={project.title}
            meta={project.year ?? undefined}
            width={project.coverWidth}
            height={project.coverHeight}
            slotAspect="auto"
            cover
            preload={slotIndex < 2}
            eager
            sizes="(max-width: 767px) 72vw, 22vw"
            className="h-full w-full"
          />
        </div>
        {/* Quiet editorial hover cue — zero clutter at rest */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-ed-obsidian/70 via-ed-obsidian/20 to-transparent px-3 pt-10 pb-2.5 text-ed-paper opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
          <span className="truncate text-[12px] font-medium tracking-[-0.01em]">
            {project.title}
          </span>
          {project.year && (
            <span className="ml-2 shrink-0 font-mono text-[10px] tabular-nums text-ed-paper/80">
              {project.year}
            </span>
          )}
        </div>
      </ProjectLinkCard>
    </motion.div>
  );
}

/**
 * Auren "The Studio" hero enhanced for 8-second buyer clarity: concise
 * positioning row + dual CTAs in the upper breathing room, giant display
 * title, and an edge-to-edge bottom-aligned 5-photo skyline ribbon.
 */
export function AurenHero({
  title,
  eyebrow = "Independent design & engineering collective",
  positioning = "Websites, brand identity, packaging, and launch visuals for ambitious startups and consumer brands.",
  projects,
}: AurenHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const titleY = useTransform(scrollYProgress, [0, 1], [0, 42]);
  const ribbonProjects = projects.slice(0, 5);

  return (
    <section
      ref={sectionRef}
      aria-label="Studio introduction"
      className="ed-hero-aura relative flex min-h-[calc(100svh-88px)] flex-col justify-between overflow-x-clip bg-ed-paper text-ed-ink"
    >
      {/* Breathing ambient gradient mesh */}
      <div aria-hidden="true" className="ed-hero-aura-layer">
        <span className="ed-hero-aura-blob ed-hero-aura-blob-a" />
        <span className="ed-hero-aura-blob ed-hero-aura-blob-b" />
        <span className="ed-hero-aura-blob ed-hero-aura-blob-c" />
      </div>

      {/* Upper 8-second clarity strip: what we do, who we help, obvious next step */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-col gap-5 px-4 pt-10 sm:px-6 md:flex-row md:items-end md:justify-between md:pt-14 lg:px-8">
        <div className="max-w-[52ch]">
          <p className="auren-eyebrow text-ed-ink-muted">{eyebrow}</p>
          <p className="mt-2.5 text-[15px] leading-[1.5] tracking-[-0.01em] text-ed-ink sm:text-[17px]">
            {positioning}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/contact"
            className="inline-flex min-h-[44px] items-center rounded-full bg-ed-obsidian px-5 text-[13px] font-medium tracking-[-0.01em] text-ed-paper transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink"
          >
            Start a project ↗
          </Link>
          <Link
            href="/work"
            className="inline-flex min-h-[44px] items-center rounded-full border border-ed-hairline-light bg-ed-paper/70 px-5 text-[13px] font-medium tracking-[-0.01em] text-ed-ink backdrop-blur-sm transition-colors hover:bg-ed-stone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink"
          >
            Explore work ↓
          </Link>
        </div>
      </div>

      {/* Giant display title positioned above the skyline ribbon */}
      <div className="relative z-10 flex flex-1 flex-col justify-end px-3 pt-10 pb-4 sm:px-5 sm:pt-14 md:pt-16 lg:px-7">
        <motion.h1
          style={{ y: titleY }}
          className="auren-parallax auren-display-tight w-full text-center text-[clamp(3.6rem,15.6vw,14.8rem)] leading-[0.88] tracking-[-0.048em] text-ed-ink md:text-left"
        >
          {title}
        </motion.h1>
      </div>

      {/* Edge-to-edge staggered bottom-aligned skyline ribbon (0px gap on desktop) */}
      {ribbonProjects.length > 0 && (
        <div
          aria-label="Featured work preview"
          className="relative z-10 flex w-full min-w-0 max-w-full snap-x snap-mandatory items-end gap-0 overflow-x-auto overflow-y-hidden md:snap-none md:overflow-hidden"
        >
          {ribbonProjects.map((project, index) => (
            <RibbonPlate
              key={project.id}
              project={project}
              slotIndex={index}
              progress={scrollYProgress}
            />
          ))}
        </div>
      )}
    </section>
  );
}
