import Link from "next/link";
import { listPublishedProjects } from "@/lib/server/projects";
import { Tag } from "@/components/ui/Tag";
import { Barcode } from "@/components/ui/Barcode";
import { EmptyState } from "@/components/ui/EmptyState";
import { SURFACES, type SurfaceKey } from "@/lib/shared/palette";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Work — NEOSTUDIO",
  description: "Selected case studies, digital flagships, and client deliverables",
};

export default async function WorkPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; tag?: string }>;
}) {
  const { category, tag } = await searchParams;
  const projects = await listPublishedProjects(category, tag);

  return (
    <div className="min-h-screen bg-paper text-ink p-4 sm:p-12">
      {/* Top Header */}
      <header className="mb-12 border-b-3 border-ink pb-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/"
              className="font-mono text-xs font-bold uppercase tracking-widest text-muted hover:text-ink"
            >
              ← NEOSTUDIO COLLECTIVE
            </Link>
            <h1 className="font-display text-4xl sm:text-6xl font-black uppercase tracking-tight text-ink mt-2">
              SELECTED WORK
            </h1>
            <p className="font-mono text-xs text-muted mt-1 uppercase tracking-wider">
              CLIENT ARCHIVES & FLAGSHIP CASE STUDIES
            </p>
          </div>

          <div className="hidden sm:block">
            <Barcode height={36} width={160} />
          </div>
        </div>

        {/* Filter bar */}
        <div className="mt-8 flex flex-wrap items-center gap-2 font-mono text-xs">
          <Link
            href="/work"
            className={`border-2 border-ink px-3 py-1 font-bold uppercase shadow-[2px_2px_0_0_var(--color-ink)] ${
              !category ? "bg-acid text-ink" : "bg-paper hover:bg-paper-dark"
            }`}
          >
            ALL
          </Link>
          <Link
            href="/work?category=web"
            className={`border-2 border-ink px-3 py-1 font-bold uppercase shadow-[2px_2px_0_0_var(--color-ink)] ${
              category === "web" ? "bg-acid text-ink" : "bg-paper hover:bg-paper-dark"
            }`}
          >
            WEB
          </Link>
          <Link
            href="/work?category=identity"
            className={`border-2 border-ink px-3 py-1 font-bold uppercase shadow-[2px_2px_0_0_var(--color-ink)] ${
              category === "identity" ? "bg-acid text-ink" : "bg-paper hover:bg-paper-dark"
            }`}
          >
            IDENTITY
          </Link>
          <Link
            href="/work?category=protocol"
            className={`border-2 border-ink px-3 py-1 font-bold uppercase shadow-[2px_2px_0_0_var(--color-ink)] ${
              category === "protocol" ? "bg-acid text-ink" : "bg-paper hover:bg-paper-dark"
            }`}
          >
            PROTOCOL
          </Link>
        </div>
      </header>

      {/* Grid */}
      {projects.length === 0 ? (
        <EmptyState
          title="NO PUBLISHED PROJECTS FOUND"
          description={
            category
              ? `No published case studies matching category "${category}".`
              : "No projects are currently published to the showcase index."
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {projects.map((project) => {
            const accentKey = (project.accent in SURFACES
              ? project.accent
              : "acid") as SurfaceKey;
            const accentDef = SURFACES[accentKey];

            return (
              <Link
                key={project.id}
                href={`/work/${project.slug}`}
                className="group relative block border-3 border-ink bg-paper shadow-[6px_6px_0_0_var(--color-ink)] hover:translate-x-1 hover:translate-y-1 hover:shadow-[2px_2px_0_0_var(--color-ink)] transition-all overflow-hidden"
              >
                {/* Accent top banner */}
                <div
                  className="h-3 w-full border-b-2 border-ink"
                  style={{ backgroundColor: accentDef.bg }}
                />

                <div className="p-6">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <Tag surface={accentKey} size="sm">
                      {project.category || "CASE STUDY"}
                    </Tag>
                    {project.year && (
                      <span className="font-mono text-xs font-bold text-muted">
                        {"//"} {project.year}
                      </span>
                    )}
                  </div>

                  <h2 className="font-display text-2xl sm:text-3xl font-black uppercase text-ink tracking-tight group-hover:text-electric transition-colors">
                    {project.title}
                  </h2>

                  {project.subtitle && (
                    <p className="font-mono text-xs text-muted mt-1 uppercase">
                      {project.subtitle}
                    </p>
                  )}

                  {project.summary && (
                    <p className="font-sans text-sm text-ink mt-4 line-clamp-3 leading-relaxed">
                      {project.summary}
                    </p>
                  )}

                  <div className="mt-6 flex items-center justify-between border-t-2 border-ink pt-3 font-mono text-xs font-bold">
                    <span className="text-muted">CLIENT: {project.client_name || "CONFIDENTIAL"}</span>
                    <span className="text-electric group-hover:underline">VIEW CASE STUDY →</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
