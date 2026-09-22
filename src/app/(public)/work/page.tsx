import Link from "next/link";
import { listPublishedProjects } from "@/lib/server/projects";
import { getMediaForProjects } from "@/lib/server/projectMedia";
import { Tag } from "@/components/ui/Tag";
import { Barcode } from "@/components/ui/Barcode";
import { EmptyState } from "@/components/ui/EmptyState";
import { TapeStrip } from "@/components/ui/TapeStrip";
import { SURFACES, type SurfaceKey } from "@/lib/shared/palette";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Work — NEOSTUDIO",
  description: "Selected case studies, digital flagships, and client deliverables.",
};

const CATEGORIES = [
  { id: "all", label: "ALL COMMISSIONS" },
  { id: "web", label: "WEB ARCHITECTURE" },
  { id: "identity", label: "BRAND IDENTITY" },
  { id: "protocol", label: "PROTOCOL & SYSTEM" },
];

export default async function WorkPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; tag?: string }>;
}) {
  const { category, tag } = await searchParams;
  const projects = await listPublishedProjects(category, tag);
  const mediaMap = await getMediaForProjects(projects.map((p) => p.id));

  const activeCategory = category || "all";

  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Header Banner */}
      <section className="border-b-3 border-ink px-4 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-muted block mb-2">
                {"//"} INDEX ARCHIVE
              </span>
              <h1 className="font-display text-4xl sm:text-7xl lg:text-8xl font-black uppercase tracking-tight text-ink">
                SELECTED WORK
              </h1>
              <p className="mt-2 font-mono text-xs sm:text-sm text-muted uppercase tracking-wider max-w-xl">
                DIGITAL COMMISSIONS, AUTONOMOUS PROTOCOLS, AND BRAND SYSTEMS BUILT TO DEFY UNIFORMITY.
              </p>
            </div>

            <div className="hidden sm:block">
              <Barcode height={36} width={160} />
            </div>
          </div>

          {/* Filter Bar (URL State: ?category=) */}
          <div className="mt-10 flex flex-wrap items-center gap-2 border-t-3 border-ink pt-6">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-muted mr-2">
              FILTER:
            </span>
            {CATEGORIES.map((cat) => {
              const isSelected = activeCategory === cat.id;
              const href = cat.id === "all" ? "/work" : `/work?category=${cat.id}`;

              return (
                <Link
                  key={cat.id}
                  href={href}
                  className={`min-h-[44px] inline-flex items-center justify-center border-2 border-ink px-3.5 py-1.5 font-mono text-xs font-bold uppercase tracking-wider transition-all ${
                    isSelected
                      ? "bg-acid text-ink shadow-[2px_2px_0_0_var(--color-ink)] translate-x-0.5 translate-y-0.5"
                      : "bg-paper text-ink shadow-[3px_3px_0_0_var(--color-ink)] hover:bg-paper-dark"
                  }`}
                >
                  {cat.label}
                </Link>
              );
            })}

            {tag && (
              <div className="ml-auto flex items-center gap-2 font-mono text-xs">
                <span className="text-muted">ACTIVE TAG:</span>
                <span className="border-2 border-ink bg-bubble px-2 py-0.5 font-bold uppercase text-ink">
                  #{tag}
                </span>
                <Link
                  href="/work"
                  className="min-h-[44px] inline-flex items-center px-2 font-bold text-electric underline hover:text-ink"
                >
                  CLEAR
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Projects Masonry Grid */}
      <section className="px-4 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-[1440px]">
          {projects.length === 0 ? (
            <div className="py-12">
              <EmptyState
                title="NO COMMISSIONS FOUND"
                description={
                  category
                    ? `No published projects found matching category "${category}".`
                    : "No published case studies available in the index archive."
                }
              />
              <div className="mt-6 text-center">
                <Link
                  href="/work"
                  className="inline-block border-2 border-ink bg-acid px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-ink shadow-[3px_3px_0_0_var(--color-ink)] hover:bg-paper"
                >
                  RESET ALL FILTERS
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              {projects.map((project, idx) => {
                const projectMedia = mediaMap[project.id] || [];
                const primaryUrl = project.cover_url || projectMedia[0]?.public_url;
                const secondMediaUrl =
                  projectMedia[1]?.public_url ||
                  (project.cover_url && projectMedia[0]?.public_url && projectMedia[0].public_url !== project.cover_url
                    ? projectMedia[0].public_url
                    : undefined);

                // Asymmetric masonry layout pattern:
                // idx % 4 === 0: 7 cols (4:3)
                // idx % 4 === 1: 5 cols (3:4)
                // idx % 4 === 2: 5 cols (1:1)
                // idx % 4 === 3: 7 cols (16:9)
                const mod = idx % 4;
                let colSpan = "md:col-span-6";
                let aspectClass = "aspect-[4/3]";

                if (mod === 0) {
                  colSpan = "md:col-span-7";
                  aspectClass = "aspect-[4/3]";
                } else if (mod === 1) {
                  colSpan = "md:col-span-5";
                  aspectClass = "aspect-[3/4]";
                } else if (mod === 2) {
                  colSpan = "md:col-span-5";
                  aspectClass = "aspect-[1/1]";
                } else if (mod === 3) {
                  colSpan = "md:col-span-7";
                  aspectClass = "aspect-[16/10]";
                }

                const accentKey = (project.accent in SURFACES
                  ? project.accent
                  : "acid") as SurfaceKey;
                const accentDef = SURFACES[accentKey];

                return (
                  <div key={project.id} className={`${colSpan} flex flex-col`}>
                    <Link
                      href={`/work/${project.slug}`}
                      className="group relative flex flex-1 flex-col border-3 border-ink bg-paper shadow-[8px_8px_0_0_var(--color-ink)] hover:translate-x-1.5 hover:translate-y-1.5 hover:shadow-[2px_2px_0_0_var(--color-ink)] transition-all overflow-hidden"
                    >
                      {/* Top Accent Strip */}
                      <div
                        className="h-3.5 w-full border-b-2 border-ink flex items-center justify-between px-3"
                        style={{ backgroundColor: accentDef.bg }}
                      >
                        <div className="h-1.5 w-1.5 rounded-full bg-ink" />
                        <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-ink">
                          {project.category || "CASE"}
                        </span>
                      </div>

                      {/* Image Frame with Cover Swap on Hover */}
                      <div
                        className={`relative w-full ${aspectClass} border-b-3 border-ink bg-ink/5 overflow-hidden`}
                      >
                        {primaryUrl ? (
                          <>
                            {/* Primary Cover Image */}
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={primaryUrl}
                              alt={project.title}
                              className={`h-full w-full object-cover grayscale contrast-125 transition-all duration-300 ${
                                secondMediaUrl
                                  ? "group-hover:opacity-0"
                                  : "group-hover:grayscale-0"
                              }`}
                            />

                            {/* Secondary Media Item swapped on hover */}
                            {secondMediaUrl && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={secondMediaUrl}
                                alt={`${project.title} alternate view`}
                                className="absolute inset-0 h-full w-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                              />
                            )}
                          </>
                        ) : (
                          <div className="h-full w-full flex items-center justify-center font-display text-4xl font-black text-ink/10">
                            NEO
                          </div>
                        )}

                        {/* Tape Strip motif on roughly every 3rd card */}
                        {idx % 3 === 1 && (
                          <div className="absolute -top-3 -right-6 z-10">
                            <TapeStrip rotation={18} width={110} />
                          </div>
                        )}
                      </div>

                      {/* Card Body */}
                      <div className="p-6 flex flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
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
                            <p className="font-mono text-xs text-muted uppercase mt-1">
                              {project.subtitle}
                            </p>
                          )}

                          {project.summary && (
                            <p className="font-body text-sm text-ink/80 mt-4 line-clamp-3 leading-relaxed">
                              {project.summary}
                            </p>
                          )}
                        </div>

                        {/* Card Footer */}
                        <div className="mt-6 flex items-center justify-between border-t-2 border-ink pt-3 font-mono text-xs font-bold">
                          <span className="text-muted truncate max-w-[180px]">
                            CLIENT: {project.client_name || "CONFIDENTIAL"}
                          </span>
                          <span className="text-electric group-hover:underline flex items-center gap-1">
                            READ CASE STUDY →
                          </span>
                        </div>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
