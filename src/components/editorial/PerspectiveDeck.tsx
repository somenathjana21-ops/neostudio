"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import type { EditorialProjectView } from "@/lib/server/editorialProjects";
import { formatIndex } from "@/lib/editorial/format";
import { MediaPlate } from "./MediaPlate";
import { ProjectLinkCard } from "./ProjectLinkCard";

export interface CategoryCount {
  name: string;
  count: number;
}

interface PerspectiveDeckProps {
  /** Manifesto statement (site content `home.intro.paragraph`). */
  statement: string;
  /** Featured projects for the pop-out deck, in archive order. */
  projects: EditorialProjectView[];
  categories: CategoryCount[];
}

type DeckCardStyle = CSSProperties & {
  "--deck-x": string;
  "--deck-z": string;
  "--deck-rotate": string;
  "--deck-scale": string;
};

interface DeckStackProps {
  projects: EditorialProjectView[];
  /** Mirror the fan direction (twin wing-stacks at ≥8 projects). */
  mirrored?: boolean;
  /** Cap how many projects are mounted in this stack. */
  limit?: number;
}

/**
 * Single-stack perspective deck. The front card pops flat on hover/focus;
 * the rest recede in Z. Discrete state only — no scroll listeners.
 */
function DeckStack({ projects, mirrored = false, limit }: DeckStackProps) {
  const [active, setActive] = useState(0);
  const shown = limit ? projects.slice(0, limit) : projects;
  const n = shown.length;
  if (n === 0) return null;

  const dir = mirrored ? -1 : 1;

  return (
    <div className="ed-deck-stack grid grid-cols-1 gap-4 sm:grid-cols-2 md:block md:h-[360px] lg:h-[420px]">
      {shown.map((project, i) => {
        const rel = i - active;
        const abs = Math.abs(rel);
        const isActive = rel === 0;
        const deckStyle: DeckCardStyle = {
          "--deck-x": `${(rel * 12 * dir).toFixed(1)}%`,
          "--deck-z": `${-abs * 46}px`,
          "--deck-rotate": `${rel * -5 * dir}deg`,
          "--deck-scale": (1 - Math.min(abs, 4) * 0.03).toFixed(3),
          zIndex: isActive ? n + 1 : n - abs,
        };
        return (
          <div
            key={project.id}
            className="ed-deck-card relative w-[min(80%,340px)] transition-transform duration-300 ease-out md:absolute md:left-1/2 md:top-1/2"
            style={deckStyle}
            onMouseEnter={() => setActive(i)}
            onFocusCapture={() => setActive(i)}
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
                sizes="(max-width: 1024px) 80vw, 340px"
              />
              <span className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="min-w-0">
                  <span className="block truncate font-ed-serif text-lg leading-tight">
                    {project.title}
                  </span>
                  <span className="mt-0.5 block truncate font-mono text-[10px] uppercase tracking-[0.14em] text-ed-ink-muted">
                    {[project.category, project.clientName].filter(Boolean).join(" · ")}
                  </span>
                </span>
                <span className="shrink-0 font-mono text-[10px] tabular-nums text-ed-ink-muted">
                  {formatIndex(project.index)} / {formatIndex(project.total)}
                </span>
              </span>
            </ProjectLinkCard>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Manifesto + perspective deck. Left: statement and category pills with real
 * counts. Right: single-stack pop-out (twin wing-stacks auto-upgrade at ≥8
 * featured projects, plan §3.12).
 */
export function PerspectiveDeck({ statement, projects, categories }: PerspectiveDeckProps) {
  const twin = projects.length >= 8;
  const half = Math.ceil(projects.length / 2);

  return (
    <section className="bg-ed-paper text-ed-ink" aria-label="Manifesto and featured work">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-4 py-20 sm:px-8 sm:py-28 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted">
            Manifesto
          </p>
          <p className="mt-5 max-w-[34ch] font-ed-serif text-[clamp(1.5rem,2.6vw,2.375rem)] leading-[1.25]">
            {statement}
          </p>

          {categories.length > 0 && (
            <div className="mt-9 flex flex-wrap gap-2">
              {categories.map((category) => (
                <Link
                  key={category.name}
                  href={`/work?category=${encodeURIComponent(category.name)}`}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-ed-hairline-light px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink transition-colors hover:border-ed-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-cobalt"
                >
                  {category.name}
                  <span className="tabular-nums text-ed-ink-muted">
                    {formatIndex(category.count)}
                  </span>
                </Link>
              ))}
            </div>
          )}

          <Link
            href="/team"
            className="mt-9 inline-flex min-h-[44px] items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink underline decoration-ed-hairline-light underline-offset-8 hover:decoration-ed-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-cobalt"
          >
            Meet the collective →
          </Link>
        </div>

        <div className="lg:col-span-7">
          {projects.length === 0 ? (
            <div className="flex h-full min-h-[240px] items-center justify-center rounded-md border border-ed-hairline-light p-10 text-center">
              <p className="max-w-sm text-ed-ink-muted">
                No featured work is staged yet.{" "}
                <Link
                  href="/contact"
                  className="text-ed-ink underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-cobalt"
                >
                  Tell us what you are making
                </Link>
                .
              </p>
            </div>
          ) : twin ? (
            <div className="grid gap-6 sm:grid-cols-2">
              <DeckStack projects={projects.slice(0, half)} limit={4} />
              <DeckStack projects={projects.slice(half)} limit={4} mirrored />
            </div>
          ) : (
            <DeckStack projects={projects} />
          )}
        </div>
      </div>
    </section>
  );
}