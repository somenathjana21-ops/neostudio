import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import {
  getCachedPublishedProjectBySlug,
  getCachedPublishedProjectSummaries,
  getProjectBySlugAdmin,
  listPublishedProjectSummaries,
} from "@/lib/server/projects";
import { getCachedMediaForProject, listMediaForProject } from "@/lib/server/projectMedia";
import { requireMember } from "@/lib/server/auth";
import { matchCoverMedia } from "@/lib/server/editorialProjects";
import { cleanProjectSummary, formatIndex } from "@/lib/editorial/format";
import { EditorialMarkdown } from "@/components/editorial/EditorialMarkdown";
import { MediaPlate } from "@/components/editorial/MediaPlate";
import { ProjectDot } from "@/components/editorial/ProjectDot";
import { CaseStudyGallery } from "./CaseStudyGallery";

export async function generateStaticParams() {
  const projects = await listPublishedProjectSummaries();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getCachedPublishedProjectBySlug(slug);

  if (!project) {
    return {
      title: "Commission Not Found — NEOSTUDIO",
    };
  }

  const cleanDesc =
    cleanProjectSummary(project.summary, project.subtitle) ||
    "Case study by NEOSTUDIO collective.";

  return {
    title: `${project.title} — NEOSTUDIO`,
    description: cleanDesc,
    alternates: {
      canonical: `/work/${project.slug}`,
    },
    openGraph: {
      title: `${project.title} — NEOSTUDIO`,
      description: cleanDesc,
      type: "article",
      images: project.cover_url ? [{ url: project.cover_url }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} — NEOSTUDIO`,
      description: cleanDesc,
      images: project.cover_url ? [project.cover_url] : [],
    },
  };
}

const ring =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-cobalt";

export default async function CaseStudyPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { slug } = await params;
  const { preview } = await searchParams;

  let project = null;
  const isPreview = preview === "true";

  if (isPreview) {
    // Authenticated members only can preview unpublished drafts
    await requireMember();
    project = await getProjectBySlugAdmin(slug);
  } else {
    // Public queries only see published projects (cached, invalidated on mutation)
    project = await getCachedPublishedProjectBySlug(slug);
  }

  if (!project) {
    notFound();
  }

  const [media, allPublished] = await Promise.all([
    isPreview ? listMediaForProject(project.id) : getCachedMediaForProject(project.id),
    getCachedPublishedProjectSummaries(),
  ]);

  // Determine Prev / Next projects for footer navigation
  const currentIndex = allPublished.findIndex((p) => p.slug === slug);
  const prevProject =
    currentIndex > 0
      ? allPublished[currentIndex - 1]
      : allPublished[allPublished.length - 1];
  const nextProject =
    currentIndex < allPublished.length - 1
      ? allPublished[currentIndex + 1]
      : allPublished[0];

  const matchedCover = matchCoverMedia(project, media);
  const coverUrl = project.cover_url || matchedCover?.public_url || null;
  const coverIsMatched =
    matchedCover !== null &&
    (coverUrl === matchedCover.public_url ||
      (matchedCover.storage_path !== null &&
        coverUrl !== null &&
        coverUrl.includes(matchedCover.storage_path)));
  const total = allPublished.length;
  const position = currentIndex >= 0 ? currentIndex + 1 : null;

  const specs: Array<{ label: string; value: React.ReactNode }> = [];
  if (project.client_name) specs.push({ label: "Client", value: project.client_name });
  if (project.year) specs.push({ label: "Year", value: String(project.year) });
  if (project.category || (project.tags && project.tags.length > 0)) {
    specs.push({
      label: "Discipline",
      value: (
        <span className="flex flex-wrap items-center gap-x-2 gap-y-0">
          {project.category && (
            <span className="inline-flex min-h-[44px] items-center uppercase">
              {project.category}
            </span>
          )}
          {(project.tags ?? []).map((t) => (
            <Link
              key={t}
              href={`/work?tag=${encodeURIComponent(t)}`}
              className={`inline-flex min-h-[44px] min-w-[44px] items-center underline underline-offset-4 ${ring}`}
            >
              #{t}
            </Link>
          ))}
        </span>
      ),
    });
  }
  if (project.role) specs.push({ label: "Role", value: project.role });

  const cleanSummary = cleanProjectSummary(project.summary, project.subtitle);

  return (
    <article className="bg-ed-paper text-ed-ink">
      {preview === "true" && !project.is_published && (
        <div className="bg-ed-cobalt px-4 py-3 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-ed-paper">
          ⚡ Authenticated preview — this project is currently unpublished (draft)
        </div>
      )}

      <div className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted">
            <Link href="/work" className={`inline-flex min-h-[44px] items-center underline-offset-4 hover:underline ${ring}`}>
              ← Work
            </Link>
            {position && total > 0 && (
              <span className="tabular-nums">
                {formatIndex(position)} / {formatIndex(total)}
              </span>
            )}
          </nav>
          <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted">
            <ProjectDot accent={project.accent} />
            {project.category ?? "Case study"}
          </span>
        </div>

        <h1 className="mt-8 max-w-5xl font-ed-serif text-[clamp(2.75rem,7vw,6.5rem)] leading-[0.98]">
          {project.title}
        </h1>
        {project.subtitle && (
          <p className="mt-4 max-w-2xl text-xl leading-relaxed text-ed-ink-muted">
            {project.subtitle}
          </p>
        )}

        {specs.length > 0 && (
          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-ed-hairline-light py-6 lg:grid-cols-4">
            {specs.map((s) => (
              <div key={s.label}>
                <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted">
                  {s.label}
                </dt>
                <dd className="mt-1 font-medium">{s.value}</dd>
              </div>
            ))}
            {project.external_url && /^https?:\/\//i.test(project.external_url) && (
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted">
                  Live
                </dt>
                <dd className="mt-1">
                  <a
                    href={project.external_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-[44px] items-center font-medium text-ed-cobalt underline-offset-4 hover:underline ${ring}`}
                  >
                    Visit live site ↗
                  </a>
                </dd>
              </div>
            )}
          </dl>
        )}
      </div>

      <div className="mx-auto mt-10 max-w-[1440px] px-4 sm:px-8">
        <MediaPlate
          src={coverUrl}
          alt={coverIsMatched && matchedCover.alt_text ? matchedCover.alt_text : project.title}
          title={project.title}
          meta={project.year ? String(project.year) : undefined}
          width={coverIsMatched ? matchedCover.width : null}
          height={coverIsMatched ? matchedCover.height : null}
          slotAspect="16 / 10"
          preload
          sizes="(max-width: 768px) 100vw, 1440px"
        />
      </div>

      {(cleanSummary || project.body_md) && (
        <section className="mx-auto grid max-w-[1440px] gap-8 px-4 py-16 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <div className="lg:sticky lg:top-24">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted">
                Case study
              </span>
              <div className="mt-3 h-px w-12 bg-ed-ink" />
            </div>
          </div>
          <div className="max-w-[62ch] lg:col-span-9">
            {cleanSummary && (
              <p className="font-ed-serif text-2xl leading-snug sm:text-[1.75rem]">
                {cleanSummary}
              </p>
            )}
            {project.body_md && (
              <div className="mt-8">
                <EditorialMarkdown content={project.body_md} />
              </div>
            )}
          </div>
        </section>
      )}

      {media.length > 0 && (
        <section className="mx-auto max-w-[1440px] px-4 pb-20 sm:px-8">
          <div className="mb-10 flex items-end justify-between border-t border-ed-hairline-light pt-10">
            <h2 className="font-ed-serif text-4xl sm:text-5xl">Deliverables</h2>
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted">
              {media.length} items
            </span>
          </div>
          <CaseStudyGallery media={media} />
        </section>
      )}

      <section
        aria-label="Start a similar project"
        className="border-t border-ed-hairline-light bg-ed-stone text-ed-ink"
      >
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-6 px-4 py-14 sm:px-8 sm:py-16">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted">
              Building something similar?
            </p>
            <h2 className="mt-3 font-ed-serif text-[clamp(2rem,4vw,3.25rem)] leading-[1.05]">
              Scope a project like {project.title}.
            </h2>
            <p className="mt-3 max-w-[46ch] text-[15px] leading-relaxed text-ed-ink-muted">
              Share your goals, timeline, and reference links. We reply within
              one business day with clear next steps.
            </p>
          </div>
          <Link
            href={`/contact?project=${encodeURIComponent(project.slug)}`}
            className={`inline-flex min-h-[44px] items-center rounded-full bg-ed-obsidian px-6 text-sm font-medium text-ed-paper transition-opacity hover:opacity-90 ${ring}`}
          >
            Start a project ↗
          </Link>
        </div>
      </section>

      <section className="border-t border-ed-hairline-light">
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted">
            <span>Archive navigation</span>
            <span className="flex gap-5">
              {prevProject && (
                <Link href={`/work/${prevProject.slug}`} className={`inline-flex min-h-[44px] items-center underline-offset-4 hover:underline ${ring}`}>
                  ← {prevProject.title}
                </Link>
              )}
              <Link href="/work" className={`inline-flex min-h-[44px] items-center underline-offset-4 hover:underline ${ring}`}>
                Index →
              </Link>
            </span>
          </div>
          {nextProject && (
            <Link
              href={`/work/${nextProject.slug}`}
              className={`group mt-8 block border-t border-ed-hairline-light pt-10 ${ring}`}
            >
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted">
                Next project
                {total > 0 && currentIndex >= 0
                  ? ` — ${formatIndex(((currentIndex + 1) % total) + 1)} / ${formatIndex(total)}`
                  : ""}
              </span>
              <span className="mt-3 flex items-baseline justify-between gap-4">
                <span className="font-ed-serif text-5xl leading-none sm:text-7xl">
                  {nextProject.title}
                </span>
                <span aria-hidden="true" className="shrink-0 font-ed-serif text-4xl transition-transform group-hover:translate-x-2 sm:text-6xl">
                  →
                </span>
              </span>
              {nextProject.subtitle && (
                <span className="mt-3 block max-w-xl text-ed-ink-muted">
                  {nextProject.subtitle}
                </span>
              )}
            </Link>
          )}
        </div>
      </section>
    </article>
  );
}
