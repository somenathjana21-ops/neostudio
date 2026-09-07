import { notFound } from "next/navigation";
import Link from "next/link";
import { getPublishedProjectBySlug } from "@/lib/server/projects";
import { listMediaForProject } from "@/lib/server/projectMedia";
import { requireMember } from "@/lib/server/auth";
import { supabaseAdmin } from "@/lib/server/supabase";
import { Tag } from "@/components/ui/Tag";
import { Barcode } from "@/components/ui/Barcode";
import { SURFACES, type SurfaceKey } from "@/lib/shared/palette";

export const dynamic = "force-dynamic";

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
    const { data } = await supabaseAdmin
      .from("projects")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();
    project = data;
  } else {
    // Public queries only see published projects
    project = await getPublishedProjectBySlug(slug);
  }

  if (!project) {
    notFound();
  }

  const media = await listMediaForProject(project.id);

  const accentKey = (project.accent in SURFACES
    ? project.accent
    : "acid") as SurfaceKey;
  const accentDef = SURFACES[accentKey];

  return (
    <article className="min-h-screen bg-paper text-ink p-4 sm:p-12">
      {/* Preview banner if in preview mode */}
      {preview === "true" && !project.is_published && (
        <div className="mb-6 border-3 border-ink bg-electric p-3 text-center font-mono text-xs font-bold text-ink uppercase shadow-[3px_3px_0_0_var(--color-ink)]">
          ⚡ AUTHENTICATED PREVIEW MODE — THIS PROJECT IS CURRENTLY UNPUBLISHED (DRAFT)
        </div>
      )}

      {/* Navigation & Header */}
      <header className="mb-12 border-b-3 border-ink pb-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <Link
            href="/work"
            className="border-2 border-ink bg-paper px-3 py-1 font-mono text-xs font-bold uppercase shadow-[2px_2px_0_0_var(--color-ink)] hover:bg-acid active:translate-x-0.5 active:translate-y-0.5"
          >
            ← ALL CASE STUDIES
          </Link>

          <div className="flex items-center gap-3">
            <Tag surface={accentKey} size="sm">
              {project.category || "CASE STUDY"}
            </Tag>
            <div className="hidden sm:block">
              <Barcode height={28} width={120} />
            </div>
          </div>
        </div>

        {/* Accent Bar */}
        <div
          className="h-3 w-full border-2 border-ink mb-6 shadow-[2px_2px_0_0_var(--color-ink)]"
          style={{ backgroundColor: accentDef.bg }}
        />

        <h1 className="font-display text-4xl sm:text-7xl font-black uppercase text-ink tracking-tight">
          {project.title}
        </h1>

        {project.subtitle && (
          <p className="font-mono text-sm sm:text-base text-muted uppercase mt-2">
            {project.subtitle}
          </p>
        )}

        {/* Metadata Strip */}
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 border-2 border-ink bg-paper-dark p-4 font-mono text-xs shadow-[3px_3px_0_0_var(--color-ink)]">
          <div>
            <span className="text-[10px] text-muted uppercase block">CLIENT</span>
            <span className="font-bold text-ink">{project.client_name || "Confidential"}</span>
          </div>
          <div>
            <span className="text-[10px] text-muted uppercase block">YEAR</span>
            <span className="font-bold text-ink">{project.year || "2026"}</span>
          </div>
          <div>
            <span className="text-[10px] text-muted uppercase block">ROLE</span>
            <span className="font-bold text-ink">{project.role || "Design & Architecture"}</span>
          </div>
          <div>
            <span className="text-[10px] text-muted uppercase block">LINK</span>
            {project.external_url ? (
              <a
                href={project.external_url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-electric hover:underline truncate block"
              >
                LIVE SITE ↗
              </a>
            ) : (
              <span className="text-muted">ARCHIVED</span>
            )}
          </div>
        </div>
      </header>

      {/* Main Body Markdown Content */}
      {project.body_md && (
        <section className="mb-12 border-b-3 border-ink pb-12 max-w-4xl">
          <div className="prose font-sans text-base text-ink whitespace-pre-wrap leading-relaxed">
            {project.body_md}
          </div>
        </section>
      )}

      {/* Project Gallery Media */}
      {media.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b-2 border-ink pb-2">
            <h2 className="font-display text-2xl font-bold uppercase text-ink">
              PROJECT ARTIFACTS & MEDIA
            </h2>
            <span className="font-mono text-xs text-muted">
              {media.length} DELIVERABLES
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            {media.map((item) => (
              <figure
                key={item.id}
                className="border-3 border-ink bg-paper p-3 shadow-[4px_4px_0_0_var(--color-ink)] space-y-2"
              >
                <div className="border-2 border-ink bg-paper-dark overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.public_url || ""}
                    alt={item.alt_text || "Project deliverable"}
                    className="w-full h-auto object-cover"
                  />
                </div>
                {item.caption && (
                  <figcaption className="font-mono text-xs text-muted italic pt-1">
                    {"//"} {item.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
