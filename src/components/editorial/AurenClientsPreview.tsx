"use client";

import { useState } from "react";
import type { EditorialProjectView } from "@/lib/server/editorialProjects";
import { MediaPlate } from "./MediaPlate";
import { ProjectLinkCard } from "./ProjectLinkCard";

interface AurenClientsPreviewProps {
  projects: EditorialProjectView[];
}

/**
 * Auren "Selected Clients" section: asymmetric 2-column split with a quiet
 * summary and bottom-left live preview stack. All project plates remain mounted
 * with compositor-only opacity/scale transitions so hovering swaps instantaneously
 * with zero blank frames or decode flashes.
 */
export function AurenClientsPreview({ projects }: AurenClientsPreviewProps) {
  const [activeId, setActiveId] = useState<string>(projects[0]?.id ?? "");

  if (projects.length === 0) return null;

  const active = projects.find((p) => p.id === activeId) ?? projects[0];

  return (
    <section
      aria-label="Selected clients"
      className="bg-ed-paper py-20 text-ed-ink sm:py-28 lg:py-36"
    >
      <div className="mx-auto grid max-w-[1600px] gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Left column (~35%): short summary + bottom-left stacked live preview plates */}
        <div className="flex flex-col justify-between lg:col-span-4">
          <p className="max-w-[30ch] text-[15px] leading-[1.48] tracking-[-0.01em] text-ed-ink-muted">
            We partner with founders, product teams, and independent brands to
            shape enduring digital work from first brief to final launch.
          </p>

          <div className="mt-12 hidden max-w-[300px] lg:mt-28 lg:block">
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-ed-stone">
              {projects.map((project) => {
                const isActive = project.id === active.id;
                return (
                  <div
                    key={project.id}
                    aria-hidden={!isActive}
                    className={`absolute inset-0 h-full w-full transition-all duration-300 ease-out ${
                      isActive
                        ? "z-10 scale-100 opacity-100"
                        : "pointer-events-none z-0 scale-[1.03] opacity-0"
                    }`}
                  >
                    <MediaPlate
                      src={project.coverUrl}
                      alt={isActive ? project.coverAlt : ""}
                      title={project.title}
                      width={project.coverWidth}
                      height={project.coverHeight}
                      slotAspect="auto"
                      cover
                      sizes="300px"
                      className="h-full w-full"
                    />
                  </div>
                );
              })}
            </div>
            <p className="mt-2.5 flex items-center justify-between text-[11px] font-medium text-ed-ink-muted">
              <span className="truncate">{active.title}</span>
              {active.year && (
                <span className="ml-2 shrink-0 font-mono tabular-nums">
                  {active.year}
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Right column (~55%): hairline-separated interactive client list */}
        <div className="lg:col-span-6 lg:col-start-7">
          <p className="auren-eyebrow text-ed-ink-muted">Selected clients</p>
          <ul className="mt-6 divide-y divide-ed-hairline-soft border-y border-ed-hairline-soft">
            {projects.map((project) => {
              const rawClient = project.clientName?.trim() ?? "";
              const label =
                rawClient.length >= 4
                  ? rawClient
                  : rawClient.length > 0
                    ? `${project.title} · ${rawClient}`
                    : project.title;
              const isActive = project.id === active.id;

              return (
                <li
                  key={project.id}
                  onPointerEnter={() => setActiveId(project.id)}
                  onFocusCapture={() => setActiveId(project.id)}
                >
                  <ProjectLinkCard
                    project={project}
                    className="group flex min-h-[60px] w-full items-center justify-between gap-4 py-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink"
                  >
                    <span
                      className={`font-ed-sans text-[clamp(1.25rem,2vw,1.65rem)] font-medium tracking-[-0.025em] transition-colors duration-200 ${
                        isActive
                          ? "text-ed-ink"
                          : "text-ed-ink-muted group-hover:text-ed-ink"
                      }`}
                    >
                      {label}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.08em] text-ed-ink-muted">
                      {project.category ?? project.year ?? "↗"}
                    </span>
                  </ProjectLinkCard>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
