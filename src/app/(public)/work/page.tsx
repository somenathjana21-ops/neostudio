import Link from "next/link";
import { cookies } from "next/headers";
import { listPublishedProjects } from "@/lib/server/projects";
import { enrichProjects } from "@/lib/server/editorialProjects";
import { formatYearRange } from "@/lib/editorial/format";
import { WorkIndexView } from "@/components/editorial/WorkIndexView";
import { ProjectOverlayHost } from "@/components/editorial/ProjectOverlayHost";
import { PortalCorridor } from "@/components/editorial/PortalCorridor";
import { WorkExperienceProvider } from "@/components/editorial/WorkExperience";
import { WorkModeHeader } from "@/components/editorial/WorkModeHeader";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Work — NEOSTUDIO",
  description: "Selected case studies, digital flagships, and client deliverables.",
};

interface WorkSearchParams {
  category?: string;
  tag?: string;
  layout?: string;
  view?: string;
}

export default async function WorkPage({
  searchParams,
}: {
  searchParams: Promise<WorkSearchParams>;
}) {
  const params = await searchParams;
  const { category, tag } = params;
  const layout = params.layout === "ledger" ? "ledger" : "grid";
  const requestedView = params.view === "index" ? "index" : "corridor";

  const [allRaw, filteredRaw] = await Promise.all([
    listPublishedProjects(),
    listPublishedProjects(category, tag),
  ]);
  const all = await enrichProjects(allRaw);
  const filteredSlugs = new Set(filteredRaw.map((p) => p.slug));
  const projects = all.filter((p) => filteredSlugs.has(p.slug));

  const canUseCorridor = projects.length >= 5;
  const showCorridor = canUseCorridor && requestedView === "corridor";
  const initialView = showCorridor ? "corridor" : "index";

  const polarityCookie = (await cookies()).get("neostudio_work_polarity")?.value;
  const initialPolarity =
    initialView === "index"
      ? "light"
      : polarityCookie === "light"
        ? "light"
        : "dark";

  const categories = [...new Set(all.map((p) => p.category).filter(Boolean))] as string[];
  const activeCategory = category || "all";
  const ring =
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--work-focus)]";

  function hrefFor(overrides: Partial<WorkSearchParams>): string {
    const next = new URLSearchParams();
    const merged: WorkSearchParams = { ...params, ...overrides };
    if (merged.category && merged.category !== "all") next.set("category", merged.category);
    if (merged.tag) next.set("tag", merged.tag);
    if (merged.layout && merged.layout !== "grid") next.set("layout", merged.layout);
    if (merged.view) next.set("view", merged.view);
    const qs = next.toString();
    return qs ? `/work?${qs}` : "/work";
  }

  const chipBase =
    "inline-flex min-h-[44px] items-center rounded-full border px-4 font-mono text-xs uppercase tracking-[0.14em]";
  const chipActive =
    "border-[var(--work-chip-bg)] bg-[var(--work-chip-bg)] font-bold text-[var(--work-chip-fg)]";
  const chipIdle =
    "border-[var(--work-frame)] text-[var(--work-fg)] hover:border-[var(--work-muted)]";

  return (
    <WorkExperienceProvider
      key={`${initialPolarity}-${initialView}`}
      initialPolarity={initialPolarity}
      initialView={initialView}
      canUseCorridor={canUseCorridor}
    >
      <div className="min-h-screen bg-[var(--work-bg)] text-[var(--work-fg)]">
        <section className="mx-auto max-w-[1440px] px-4 pt-12 sm:px-8 sm:pt-16">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--work-muted)]">
            Archive · {all.length} {all.length === 1 ? "project" : "projects"}
          </p>
          <h1 className="mt-3 font-ed-serif text-6xl leading-[0.98] sm:text-7xl">
            {formatYearRange(all.map((p) => p.year))}
          </h1>

          <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-[var(--work-frame)] pt-6">
            <Link
              href={hrefFor({ category: "all" })}
              aria-current={activeCategory === "all" ? "true" : undefined}
              className={`${chipBase} ${activeCategory === "all" ? chipActive : chipIdle} ${ring}`}
            >
              All
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat}
                href={hrefFor({ category: cat })}
                aria-current={activeCategory === cat ? "true" : undefined}
                className={`${chipBase} ${activeCategory === cat ? chipActive : chipIdle} ${ring}`}
              >
                {cat}
              </Link>
            ))}

            {tag && (
              <span className="ml-2 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em]">
                <span className="text-[var(--work-muted)]">Tag</span>
                <span className="rounded-full bg-[var(--work-chip-bg)] px-3 py-1 font-bold text-[var(--work-chip-fg)]">
                  #{tag}
                </span>
                <Link
                  href={hrefFor({ tag: undefined })}
                  className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center underline underline-offset-4 ${ring}`}
                >
                  Clear
                </Link>
              </span>
            )}

            <WorkModeHeader
              corridorHref={hrefFor({ view: "corridor", layout: undefined })}
              indexHref={hrefFor({ view: "index", layout: undefined })}
              gridHref={hrefFor({ view: "index", layout: "grid" })}
              ledgerHref={hrefFor({ view: "index", layout: "ledger" })}
              layout={layout}
            />
          </div>
        </section>

        {projects.length === 0 ? (
          <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8">
            <div className="border-t border-[var(--work-frame)] py-16 text-center">
              <p className="font-ed-serif text-4xl italic">
                {category || tag ? "Nothing matches those filters yet." : "No published work yet."}
              </p>
              <p className="mx-auto mt-3 max-w-md text-[var(--work-muted)]">
                {category || tag
                  ? "Try a different category or tag — the archive is small and specific."
                  : "New case studies are being prepared. Tell us what you are making in the meantime."}
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href={hrefFor({ category: "all", tag: undefined })}
                  className={`inline-flex min-h-[44px] items-center rounded-full bg-[var(--work-chip-bg)] px-6 text-sm font-medium text-[var(--work-chip-fg)] ${ring}`}
                >
                  Clear filters
                </Link>
                <Link
                  href="/contact"
                  className={`inline-flex min-h-[44px] items-center rounded-full border border-[var(--work-frame)] px-6 text-sm ${ring}`}
                >
                  Start a project ↗
                </Link>
              </div>
            </div>
          </section>
        ) : (
          <ProjectOverlayHost projects={all}>
            {showCorridor ? (
              <>
                <PortalCorridor projects={projects} />
                <section className="ed-work-index-fallback mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16">
                  <WorkIndexView projects={projects} layout={layout} />
                </section>
              </>
            ) : (
              <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16">
                <WorkIndexView projects={projects} layout={layout} />
              </section>
            )}
          </ProjectOverlayHost>
        )}
      </div>
    </WorkExperienceProvider>
  );
}
