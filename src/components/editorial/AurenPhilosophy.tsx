"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import type { EditorialProjectView } from "@/lib/server/editorialProjects";
import { MediaPlate } from "./MediaPlate";
import { ProjectLinkCard } from "./ProjectLinkCard";

interface AurenPhilosophyProps {
  copy: string;
  /** Primary large color photograph on the right. */
  primaryProject?: EditorialProjectView;
  /** Secondary smaller grayscale photograph anchored bottom-left. */
  secondaryProject?: EditorialProjectView;
}

/**
 * Auren Philosophy band on warm stone (`ed-stone`): asymmetric 2-column split
 * pairing a restrained ethos statement and small B&W frame on the left with
 * a large color plate on the right, linked by subtle differential parallax.
 */
export function AurenPhilosophy({
  copy,
  primaryProject,
  secondaryProject,
}: AurenPhilosophyProps) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const smallY = useTransform(scrollYProgress, [0, 1], [18, -22]);
  const largeY = useTransform(scrollYProgress, [0, 1], [-18, 28]);

  return (
    <section
      ref={ref}
      aria-label="Philosophy"
      className="bg-ed-stone py-20 text-ed-ink sm:py-28 lg:py-36"
    >
      <div className="mx-auto grid max-w-[1600px] gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Left column (~42%): eyebrow + paragraph + generous whitespace + small B&W frame */}
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <p className="auren-eyebrow text-ed-ink-muted">Philosophy</p>
            <p className="mt-8 max-w-[34ch] font-ed-sans text-[clamp(1.2rem,1.6vw,1.45rem)] font-normal leading-[1.35] tracking-[-0.02em] text-ed-ink">
              {copy}
            </p>
          </div>

          {secondaryProject && (
            <motion.div
              style={{ y: smallY }}
              className="auren-parallax mt-16 max-w-[260px] lg:mt-32"
            >
              <ProjectLinkCard
                project={secondaryProject}
                className="group block overflow-hidden bg-ed-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink"
              >
                <div className="transition-transform duration-700 ease-out group-hover:scale-[1.03]">
                  <MediaPlate
                    src={secondaryProject.coverUrl}
                    alt={secondaryProject.coverAlt}
                    title={secondaryProject.title}
                    width={secondaryProject.coverWidth}
                    height={secondaryProject.coverHeight}
                    slotAspect="4 / 3"
                    cover
                    sizes="260px"
                    className="grayscale transition-[filter] duration-500 group-hover:grayscale-0"
                  />
                </div>
              </ProjectLinkCard>
              <p className="mt-2.5 text-[11px] font-medium tracking-[-0.01em] text-ed-ink-muted">
                {secondaryProject.title}
                {secondaryProject.year ? ` — ${secondaryProject.year}` : ""}
              </p>
            </motion.div>
          )}
        </div>

        {/* Right column (~50%): large full-color project frame */}
        <div className="lg:col-span-6 lg:col-start-7">
          {primaryProject && (
            <motion.div style={{ y: largeY }} className="auren-parallax">
              <ProjectLinkCard
                project={primaryProject}
                className="group block overflow-hidden bg-ed-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink"
              >
                <div className="transition-transform duration-700 ease-out group-hover:scale-[1.025]">
                  <MediaPlate
                    src={primaryProject.coverUrl}
                    alt={primaryProject.coverAlt}
                    title={primaryProject.title}
                    width={primaryProject.coverWidth}
                    height={primaryProject.coverHeight}
                    slotAspect="5 / 4"
                    cover
                    sizes="(max-width: 1023px) 100vw, 48vw"
                  />
                </div>
              </ProjectLinkCard>
              <div className="mt-3 flex items-center justify-between text-[11px] font-medium text-ed-ink-muted">
                <span>{primaryProject.title}</span>
                {primaryProject.category && (
                  <span className="uppercase tracking-[0.08em]">
                    {primaryProject.category}
                  </span>
                )}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
