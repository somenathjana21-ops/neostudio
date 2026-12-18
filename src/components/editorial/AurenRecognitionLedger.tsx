import Link from "next/link";
import type { EditorialProjectView } from "@/lib/server/editorialProjects";
import { ProjectLinkCard } from "./ProjectLinkCard";

interface DisciplineItem {
  name: string;
  count: number;
}

interface AurenRecognitionLedgerProps {
  disciplines: DisciplineItem[];
  projects: EditorialProjectView[];
}

function shortYear(year: string | null): string {
  if (!year) return "—";
  return year.length === 4 ? year.slice(2) : year;
}

/**
 * Auren "Recognition" stone band (`ed-stone`), populated strictly with real
 * NEOSTUDIO data: left table of disciplines with real project counts, right
 * table of published archive entries linked straight to case-study overlays.
 */
export function AurenRecognitionLedger({
  disciplines,
  projects,
}: AurenRecognitionLedgerProps) {
  return (
    <section
      aria-label="Practice and archive"
      className="bg-ed-stone py-20 text-ed-ink sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        {/* Left-aligned 3-line display heading */}
        <h2 className="auren-heading max-w-[14ch] text-[clamp(2.35rem,4.6vw,3.85rem)] text-ed-ink">
          Built across
          <br />
          strategy, systems
          <br />
          and digital craft
        </h2>

        {/* Full-width hairline divider */}
        <div className="mt-12 border-t border-ed-hairline-light pt-12 sm:mt-16 sm:pt-14">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-8">
            {/* Left table: real disciplines */}
            <div className="lg:col-span-5">
              <p className="auren-eyebrow text-ed-ink-muted">Disciplines</p>
              <ul className="mt-6 divide-y divide-ed-hairline-light border-y border-ed-hairline-light">
                {disciplines.slice(0, 6).map((item) => (
                  <li key={item.name}>
                    <Link
                      href={`/work?category=${encodeURIComponent(item.name)}&view=index`}
                      className="group flex min-h-[52px] items-center justify-between gap-4 text-[14px] font-medium tracking-[-0.01em] text-ed-ink transition-colors hover:text-ed-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink"
                    >
                      <span className="capitalize">{item.name}</span>
                      <span className="font-mono text-[11px] tabular-nums text-ed-ink-muted transition-transform duration-200 group-hover:translate-x-0.5">
                        {String(item.count).padStart(2, "0")}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right table: real archive entries */}
            <div className="lg:col-span-5 lg:col-start-8">
              <p className="auren-eyebrow text-ed-ink-muted">Archive index</p>
              <ul className="mt-6 divide-y divide-ed-hairline-light border-y border-ed-hairline-light">
                {projects.slice(0, 8).map((project) => (
                  <li key={project.id}>
                    <ProjectLinkCard
                      project={project}
                      className="group flex min-h-[52px] items-center justify-between gap-4 text-[14px] font-medium tracking-[-0.01em] text-ed-ink transition-colors hover:text-ed-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink"
                    >
                      <span className="flex items-center gap-3 truncate">
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 shrink-0 rounded-full bg-ed-ink opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
                        />
                        <span className="truncate">{project.title}</span>
                      </span>
                      <span className="shrink-0 font-mono text-[11px] tabular-nums text-ed-ink-muted">
                        {shortYear(project.year)}
                      </span>
                    </ProjectLinkCard>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
