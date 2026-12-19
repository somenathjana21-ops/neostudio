"use client";

import { useState, Fragment } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { EditorialProjectView } from "@/lib/server/editorialProjects";
import { MediaPlate } from "./MediaPlate";
import { ProjectLinkCard } from "./ProjectLinkCard";
import { cleanProjectSummary } from "@/lib/editorial/format";

interface AurenHighlightsProps {
  /** Top 3 published projects powering the 3 visual pillars. */
  projects: EditorialProjectView[];
}

/**
 * Auren "Studio Highlights" — 4-slot hairline-divided interactive pillar strip.
 * Contains 3 numbered real project pillars plus 1 dynamic description column
 * that shifts cleanly beside whichever pillar is active (01/02/03), strictly
 * clipped within its grid cell so thumbnails never overlap neighbouring copy.
 */
export function AurenHighlights({ projects }: AurenHighlightsProps) {
  const pillars = projects.slice(0, 3);
  const [activeIndex, setActiveIndex] = useState(0);

  if (pillars.length === 0) return null;

  const active = pillars[activeIndex] ?? pillars[0];

  return (
    <section
      aria-label="Studio highlights"
      className="bg-ed-paper py-20 text-ed-ink sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        {/* Centered header */}
        <div className="mx-auto max-w-[720px] text-center">
          <p className="auren-eyebrow text-ed-ink-muted">Studio highlights</p>
          <h2 className="auren-heading mt-5 text-[clamp(2.25rem,4.4vw,3.65rem)] text-ed-ink">
            Designed for clarity
            <br />
            and digital craft
          </h2>
        </div>

        {/* Desktop 4-slot hairline-divided pillar accordion */}
        <div className="mt-16 hidden overflow-hidden border-t border-ed-hairline-light lg:grid lg:grid-cols-4">
          {pillars.map((project, index) => {
            const isActive = index === activeIndex;
            const idx = String(index + 1).padStart(2, "0");

            return (
              <Fragment key={project.id}>
                <div
                  className={`flex min-w-0 flex-col overflow-hidden border-l border-ed-hairline-light px-5 pt-5 pb-4 first:border-l-0 ${
                    index === pillars.length - 1 && !isActive
                      ? "border-r border-ed-hairline-light"
                      : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-pressed={isActive}
                    className="group flex w-full flex-1 flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ed-ink"
                  >
                    <span
                      className={`font-mono text-[11px] tabular-nums tracking-[0.08em] transition-colors ${
                        isActive ? "text-ed-ink" : "text-ed-ink-muted"
                      }`}
                    >
                      {idx}
                    </span>

                    <div className="relative mt-6 w-full overflow-hidden bg-ed-stone">
                      <div
                        className={`w-full overflow-hidden transition-opacity duration-500 ${
                          isActive
                            ? "opacity-100"
                            : "opacity-85 group-hover:opacity-100"
                        }`}
                      >
                        <div className="transition-transform duration-500 ease-out group-hover:scale-[1.03]">
                          <MediaPlate
                            src={project.coverUrl}
                            alt={project.coverAlt}
                            title={project.title}
                            width={project.coverWidth}
                            height={project.coverHeight}
                            slotAspect="4 / 5"
                            cover
                            sizes="24vw"
                            className="w-full"
                          />
                        </div>
                      </div>
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ed-obsidian/75 via-ed-obsidian/25 to-transparent px-4 pt-14 pb-4 text-ed-paper">
                        <span className="block font-ed-sans text-[clamp(1.15rem,1.45vw,1.35rem)] font-medium leading-[1.12] tracking-[-0.025em]">
                          {project.title}
                        </span>
                      </div>
                    </div>
                  </button>
                </div>

                {isActive && (
                  <div
                    key={`detail-${project.id}`}
                    className="flex min-w-0 flex-col justify-between overflow-hidden border-l border-ed-hairline-light px-6 pt-5 pb-4"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={active.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="flex h-full flex-col justify-between"
                      >
                        <div>
                          <p className="auren-eyebrow text-ed-ink-muted">
                            {active.category ?? "Case study"}
                            {active.year ? ` · ${active.year}` : ""}
                          </p>
                          <p className="mt-6 text-[15px] leading-[1.52] text-ed-ink">
                            {cleanProjectSummary(
                              active.summary,
                              active.subtitle,
                              `A closer look at how NEOSTUDIO designed and engineered ${active.title}.`,
                            )}
                          </p>
                          {active.clientName && (
                            <p className="mt-6 border-t border-ed-hairline-light pt-4 text-[12px] text-ed-ink-muted">
                              Client: <span className="text-ed-ink">{active.clientName}</span>
                            </p>
                          )}
                        </div>

                        <div className="mt-10 pt-4">
                          <ProjectLinkCard
                            project={active}
                            className="inline-flex min-h-[44px] items-center gap-2 text-[13px] font-medium text-ed-ink underline decoration-ed-hairline-light underline-offset-4 transition-colors hover:decoration-ed-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink"
                          >
                            View case study <span aria-hidden="true">↗</span>
                          </ProjectLinkCard>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                )}
              </Fragment>
            );
          })}
        </div>

        {/* Tablet & mobile clean interactive stack */}
        <div className="mt-12 divide-y divide-ed-hairline-light border-y border-ed-hairline-light lg:hidden">
          {pillars.map((project, index) => {
            const isActive = index === activeIndex;
            const idx = String(index + 1).padStart(2, "0");

            return (
              <div key={project.id} className="py-5">
                <button
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-expanded={isActive}
                  className="flex min-h-[44px] w-full items-center justify-between gap-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink"
                >
                  <span className="flex items-baseline gap-4">
                    <span className="font-mono text-[11px] tabular-nums text-ed-ink-muted">
                      {idx}
                    </span>
                    <span className="font-ed-sans text-xl font-medium tracking-[-0.025em] text-ed-ink">
                      {project.title}
                    </span>
                  </span>
                  <span className="font-mono text-xs text-ed-ink-muted">
                    {isActive ? "−" : "+"}
                  </span>
                </button>

                {isActive && (
                  <div className="mt-4 grid gap-4 sm:grid-cols-2 sm:items-end">
                    <div className="overflow-hidden bg-ed-stone">
                      <MediaPlate
                        src={project.coverUrl}
                        alt={project.coverAlt}
                        title={project.title}
                        width={project.coverWidth}
                        height={project.coverHeight}
                        slotAspect="4 / 3"
                        cover
                        sizes="(max-width: 1023px) 100vw, 50vw"
                      />
                    </div>
                    <div>
                      <p className="text-[14px] leading-relaxed text-ed-ink-muted">
                        {cleanProjectSummary(
                          project.summary,
                          project.subtitle,
                          `Selected case study from ${project.year ?? "our archive"}.`,
                        )}
                      </p>
                      <ProjectLinkCard
                        project={project}
                        className="mt-4 inline-flex min-h-[44px] items-center gap-2 text-[13px] font-medium text-ed-ink underline decoration-ed-hairline-light underline-offset-4 hover:decoration-ed-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink"
                      >
                        View case study <span aria-hidden="true">↗</span>
                      </ProjectLinkCard>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
