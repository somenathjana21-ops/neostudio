import type { EditorialProjectView } from "@/lib/server/editorialProjects";
import { formatIndex } from "@/lib/editorial/format";
import { MediaPlate } from "./MediaPlate";
import { ProjectLinkCard } from "./ProjectLinkCard";
import { ProjectDot } from "./ProjectDot";
import { Reveal } from "./Reveal";

interface WorkIndexViewProps {
  projects: EditorialProjectView[];
  layout: "grid" | "ledger";
}

export function WorkIndexView({ projects, layout }: WorkIndexViewProps) {
  const ring =
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--work-focus)]";

  if (layout === "ledger") {
    return (
      <ol>
        {projects.map((p, i) => (
          <li key={p.id} className="border-t border-[var(--work-frame)] last:border-b">
            <Reveal index={i}>
              <ProjectLinkCard
                project={p}
                className={`group relative flex min-h-[44px] items-baseline gap-4 px-1 py-4 ${ring}`}
              >
                <span className="w-10 shrink-0 font-mono text-xs tracking-[0.14em] text-[var(--work-muted)]">
                  {formatIndex(p.index)}
                </span>
                <span className="min-w-0 flex-1 truncate font-ed-serif text-2xl leading-tight sm:text-3xl">
                  {p.title}
                </span>
                <span className="hidden max-w-[220px] truncate font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--work-muted)] md:block">
                  {p.clientName ?? ""}
                </span>
                <span className="hidden font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--work-muted)] lg:block">
                  {p.category ?? ""}
                </span>
                <span className="shrink-0 font-mono text-xs tabular-nums text-[var(--work-muted)]">
                  {p.year ?? ""}
                </span>
                <span aria-hidden="true" className="shrink-0 transition-transform group-hover:translate-x-1">
                  →
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-[16%] top-1/2 z-10 hidden w-56 -translate-y-1/2 rotate-2 opacity-0 shadow-ed-ambient transition-opacity duration-200 group-hover:opacity-100 lg:block"
                >
                  <MediaPlate
                    src={p.coverUrl}
                    alt=""
                    title={p.title}
                    width={p.coverWidth}
                    height={p.coverHeight}
                    contained
                    surface="work"
                    sizes="224px"
                  />
                </span>
              </ProjectLinkCard>
            </Reveal>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((p, i) => (
        <Reveal key={p.id} index={i}>
          <ProjectLinkCard project={p} className={`group block ${ring}`}>
            <MediaPlate
              src={p.coverUrl}
              alt={p.coverAlt}
              title={p.title}
              meta={p.year ?? undefined}
              width={p.coverWidth}
              height={p.coverHeight}
              slotAspect="4 / 3"
              contained
              surface="work"
              priority={i === 0}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
            <div className="mt-4 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--work-muted)]">
              <ProjectDot accent={p.accent} surface="work" />
              <span className="tabular-nums">
                {formatIndex(p.index)} / {formatIndex(p.total)}
              </span>
              {p.year && <span className="tabular-nums">{p.year}</span>}
              <span aria-hidden="true" className="ml-auto transition-transform group-hover:translate-x-1">→</span>
            </div>
            <h2 className="mt-2 font-ed-serif text-[1.75rem] leading-tight">
              {p.title}
            </h2>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--work-muted)]">
              {[p.category, p.clientName].filter(Boolean).join(" · ")}
            </p>
          </ProjectLinkCard>
        </Reveal>
      ))}
    </div>
  );
}
