import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import {
  getPublishedProjectBySlug,
  getProjectBySlugAdmin,
  listPublishedProjects,
} from "@/lib/server/projects";
import { listMediaForProject } from "@/lib/server/projectMedia";
import { requireMember } from "@/lib/server/auth";
import { Tag } from "@/components/ui/Tag";
import { Barcode } from "@/components/ui/Barcode";
import { MarkdownRenderer } from "@/components/ui/MarkdownRenderer";
import { CaseStudyGallery } from "./CaseStudyGallery";
import { SURFACES, type SurfaceKey } from "@/lib/shared/palette";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  const projects = await listPublishedProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);

  if (!project) {
    return {
      title: "Commission Not Found — NEOSTUDIO",
    };
  }

  return {
    title: `${project.title} — NEOSTUDIO`,
    description:
      project.subtitle || project.summary || "Case study by NEOSTUDIO collective",
    openGraph: {
      title: `${project.title} — NEOSTUDIO`,
      description: project.summary || project.subtitle || undefined,
      images: project.cover_url ? [{ url: project.cover_url }] : [],
    },
  };
}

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

  if (preview === "true") {
    // Authenticated members only can preview unpublished drafts
    await requireMember();
    project = await getProjectBySlugAdmin(slug);
  } else {
    // Public queries only see published projects
    project = await getPublishedProjectBySlug(slug);
  }

  if (!project) {
    notFound();
  }

  const [media, allPublished] = await Promise.all([
    listMediaForProject(project.id),
    listPublishedProjects(),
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

  const accentKey = (project.accent in SURFACES
    ? project.accent
    : "acid") as SurfaceKey;
  const accentDef = SURFACES[accentKey];
  const coverUrl = project.cover_url || media[0]?.public_url;

  return (
    <article className="min-h-screen bg-paper text-ink">
      {/* Preview Banner for Draft Mode */}
      {preview === "true" && !project.is_published && (
        <div className="border-b-3 border-ink bg-electric p-3 text-center font-mono text-xs font-bold text-paper uppercase tracking-wider shadow-[3px_3px_0_0_var(--color-ink)]">
          ⚡ AUTHENTICATED PREVIEW MODE — THIS PROJECT IS CURRENTLY UNPUBLISHED (DRAFT)
        </div>
      )}

      {/* Sub-header Bar */}
      <div className="border-b-3 border-ink bg-paper px-4 py-4 sm:px-8">
        <div className="mx-auto max-w-[1440px] flex items-center justify-between">
          <Link
            href="/work"
            className="border-2 border-ink bg-paper px-3 py-1 font-mono text-xs font-bold uppercase shadow-[2px_2px_0_0_var(--color-ink)] hover:bg-acid active:translate-x-0.5 active:translate-y-0.5 transition-all"
          >
            ← BACK TO ARCHIVES
          </Link>

          <div className="flex items-center gap-3">
            <Tag surface={accentKey} size="sm">
              {project.category || "COMMISSION"}
            </Tag>
            <div className="hidden sm:block">
              <Barcode height={24} width={100} />
            </div>
          </div>
        </div>
      </div>

      {/* Full-Bleed Cover at 70vh */}
      <div className="relative h-[65vh] sm:h-[70vh] w-full border-b-3 border-ink bg-ink overflow-hidden">
        {coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverUrl}
            alt={project.title}
            className="h-full w-full object-cover grayscale contrast-125"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center font-display text-8xl font-black text-paper/10">
            NEO
          </div>
        )}

        {/* Accent Color Band */}
        <div
          className="absolute bottom-0 left-0 right-0 h-4 border-t-2 border-ink"
          style={{ backgroundColor: accentDef.bg }}
        />
      </div>

      {/* Asymmetric Meta Block (Title cols 1–7, Metadata cols 9–12) */}
      <section className="border-b-3 border-ink px-4 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-[1440px]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Title & Subtitle (Cols 1-8) */}
            <div className="lg:col-span-8">
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-muted block mb-3">
                {"//"} CASE DOSSIER
              </span>
              <h1 className="font-display text-4xl sm:text-7xl lg:text-8xl font-black uppercase tracking-tight leading-[0.88] text-ink">
                {project.title}
              </h1>
              {project.subtitle && (
                <p className="mt-4 font-mono text-sm sm:text-base font-bold uppercase text-muted tracking-wide max-w-2xl">
                  {project.subtitle}
                </p>
              )}
            </div>

            {/* Tight Mono Spec Table (Cols 9-12) */}
            <div className="lg:col-start-9 lg:col-span-4 border-3 border-ink bg-paper shadow-[6px_6px_0_0_var(--color-ink)] p-6 font-mono text-xs">
              <div className="border-b-2 border-ink pb-2 mb-4 flex items-center justify-between">
                <span className="font-bold text-ink uppercase tracking-wider">
                  SPEC SHEET
                </span>
                <span className="text-[10px] text-muted">ID: {project.id.slice(0, 8)}</span>
              </div>

              <dl className="space-y-3">
                <div className="flex justify-between border-b border-ink/20 pb-2">
                  <dt className="text-muted uppercase">CLIENT</dt>
                  <dd className="font-bold text-ink uppercase">
                    {project.client_name || "CONFIDENTIAL"}
                  </dd>
                </div>
                <div className="flex justify-between border-b border-ink/20 pb-2">
                  <dt className="text-muted uppercase">YEAR</dt>
                  <dd className="font-bold text-ink">{project.year || "2026"}</dd>
                </div>
                <div className="flex justify-between border-b border-ink/20 pb-2">
                  <dt className="text-muted uppercase">ROLE</dt>
                  <dd className="font-bold text-ink uppercase">
                    {project.role || "ARCHITECTURE"}
                  </dd>
                </div>
                <div className="flex justify-between border-b border-ink/20 pb-2">
                  <dt className="text-muted uppercase">CATEGORY</dt>
                  <dd className="font-bold text-ink uppercase">
                    {project.category || "GENERAL"}
                  </dd>
                </div>
                {project.tags && project.tags.length > 0 && (
                  <div className="pt-1">
                    <dt className="text-muted uppercase mb-1.5">STACK / TAGS</dt>
                    <dd className="flex flex-wrap gap-1">
                      {project.tags.map((t) => (
                        <Link
                          key={t}
                          href={`/work?tag=${encodeURIComponent(t)}`}
                          className="border border-ink bg-paper-dark px-1.5 py-0.5 text-[10px] font-bold hover:bg-acid transition-colors"
                        >
                          #{t}
                        </Link>
                      ))}
                    </dd>
                  </div>
                )}
                {project.external_url && /^https?:\/\//i.test(project.external_url) && (
                  <div className="pt-2">
                    <a
                      href={project.external_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-center border-2 border-ink bg-acid py-2 font-bold text-ink shadow-[2px_2px_0_0_var(--color-ink)] hover:bg-paper transition-colors"
                    >
                      VISIT LIVE DEPLOYMENT ↗
                    </a>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Summary Band */}
      {project.summary && (
        <section className="border-b-3 border-ink bg-paper-dark px-4 py-12 sm:px-8 sm:py-16">
          <div className="mx-auto max-w-[1440px]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-3">
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-muted block mb-2">
                  {"//"} EXECUTIVE BRIEF
                </span>
              </div>
              <div className="lg:col-span-9">
                <p className="font-body text-xl sm:text-2xl font-medium leading-relaxed text-ink">
                  {project.summary}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Main Body Markdown Section */}
      {project.body_md && (
        <section className="border-b-3 border-ink px-4 py-16 sm:px-8 sm:py-24">
          <div className="mx-auto max-w-[1440px]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-3">
                <div className="sticky top-24">
                  <span className="font-mono text-xs font-bold uppercase tracking-widest text-muted block mb-2">
                    {"//"} NARRATIVE
                  </span>
                  <div className="h-1 w-12 bg-ink mb-4" />
                  <p className="font-mono text-xs text-muted leading-relaxed uppercase">
                    DETAILED DISPATCH COVERING SYSTEM CONSTRAINTS, TECHNICAL STRATEGY, AND DESIGN SOLUTIONS.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-9 max-w-3xl">
                <MarkdownRenderer content={project.body_md} />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Media Deliverables Gallery */}
      {media.length > 0 && (
        <section className="border-b-3 border-ink px-4 py-16 sm:px-8 sm:py-24 bg-paper">
          <div className="mx-auto max-w-[1440px]">
            <div className="flex items-end justify-between border-b-3 border-ink pb-6 mb-12">
              <div>
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-muted block">
                  {"//"} ARTIFACT SHOWCASE
                </span>
                <h2 className="font-display text-3xl sm:text-5xl font-black uppercase tracking-tight text-ink mt-2">
                  PROJECT DELIVERABLES
                </h2>
              </div>
              <span className="font-mono text-xs font-bold uppercase text-muted">
                {media.length} DELIVERABLES LOGGED
              </span>
            </div>

            <CaseStudyGallery media={media} />
          </div>
        </section>
      )}

      {/* Prev / Next Project Navigation Band */}
      <section className="bg-ink text-paper border-b-3 border-ink px-4 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex items-center justify-between border-b-2 border-paper/20 pb-4 mb-8">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-acid">
              {"//"} ARCHIVE NAVIGATION
            </span>
            <Link
              href="/work"
              className="font-mono text-xs font-bold uppercase tracking-wider text-paper hover:text-acid transition-colors"
            >
              INDEX OVERVIEW →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {prevProject && (
              <Link
                href={`/work/${prevProject.slug}`}
                className="group border-2 border-paper/30 bg-ink p-6 hover:border-acid hover:bg-paper/5 transition-all"
              >
                <span className="font-mono text-xs text-muted uppercase block mb-1">
                  ← PREVIOUS COMMISSION
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-black uppercase text-paper group-hover:text-acid transition-colors">
                  {prevProject.title}
                </h3>
                {prevProject.subtitle && (
                  <p className="font-mono text-xs text-paper/60 uppercase mt-1">
                    {prevProject.subtitle}
                  </p>
                )}
              </Link>
            )}

            {nextProject && (
              <Link
                href={`/work/${nextProject.slug}`}
                className="group border-2 border-paper/30 bg-ink p-6 hover:border-acid hover:bg-paper/5 transition-all text-left md:text-right"
              >
                <span className="font-mono text-xs text-muted uppercase block mb-1">
                  NEXT COMMISSION →
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-black uppercase text-paper group-hover:text-acid transition-colors">
                  {nextProject.title}
                </h3>
                {nextProject.subtitle && (
                  <p className="font-mono text-xs text-paper/60 uppercase mt-1">
                    {nextProject.subtitle}
                  </p>
                )}
              </Link>
            )}
          </div>
        </div>
      </section>
    </article>
  );
}
