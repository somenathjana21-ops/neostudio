import Link from "next/link";
import type { EditorialProjectView } from "@/lib/server/editorialProjects";
import { formatIndex } from "@/lib/editorial/format";
import { MediaPlate } from "./MediaPlate";
import { ProjectLinkCard } from "./ProjectLinkCard";

interface SelectedWorkCobaltProps {
  /** Up to 8 projects, archive order. */
  projects: EditorialProjectView[];
  /** Full year-range label, e.g. "Selected work, 2024 — 2026". */
  yearRangeLabel: string;
  totalCount: number;
}

/**
 * Cobalt Selected Work band: sharp 0px matted plates over cobalt, dynamic
 * year-range label from real data, cards open the shared ProjectOverlay.
 */
export function SelectedWorkCobalt({
  projects,
  yearRangeLabel,
  totalCount,
}: SelectedWorkCobaltProps) {
  return (
    <section className="ed-focus-dark bg-ed-cobalt text-ed-paper" aria-label="Selected work">
      <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-8 sm:py-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-cobalt-muted">
              The archive · {formatIndex(totalCount)}{" "}
              {totalCount === 1 ? "project" : "projects"}
            </p>
            <h2 className="mt-3 font-ed-serif text-[clamp(2rem,4.2vw,3.75rem)] leading-[1.02]">
              {yearRangeLabel}
            </h2>
          </div>
          <Link
            href="/work"
            className="inline-flex min-h-[44px] items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ed-cobalt-muted underline decoration-ed-cobalt-muted/40 underline-offset-8 hover:text-ed-paper hover:decoration-ed-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
          >
            View full archive →
          </Link>
        </div>

        {projects.length === 0 ? (
          <div className="mt-12 border-t border-ed-cobalt-muted/30 py-16 text-center">
            <p className="font-ed-serif text-3xl italic leading-tight">
              Nothing published yet.
            </p>
            <p className="mx-auto mt-3 max-w-md text-ed-cobalt-muted">
              The archive opens with the first commission. Tell us what you are
              making in the meantime.
            </p>
            <Link
              href="/contact"
              className="mt-8 inline-flex min-h-[44px] items-center rounded-full bg-ed-paper px-6 text-sm font-medium text-ed-cobalt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
            >
              Start a project ↗
            </Link>
          </div>
        ) : (
          <div className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2">
            {projects.map((project) => (
              <ProjectLinkCard
                key={project.id}
                project={project}
                className="group block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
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
                  dark
                  sizes="(max-width: 640px) 100vw, 46vw"
                />
                <span className="mt-3 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-ed-cobalt-muted">
                  <span className="tabular-nums">
                    {formatIndex(project.index)} / {formatIndex(project.total)}
                  </span>
                  {project.year && <span className="tabular-nums">{project.year}</span>}
                  <span
                    aria-hidden="true"
                    className="ml-auto transition-transform group-hover:translate-x-1"
                  >
                    →
                  </span>
                </span>
                <h3 className="mt-2 font-ed-serif text-2xl leading-tight">
                  {project.title}
                </h3>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-ed-cobalt-muted">
                  {[project.category, project.clientName].filter(Boolean).join(" · ")}
                </p>
              </ProjectLinkCard>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}