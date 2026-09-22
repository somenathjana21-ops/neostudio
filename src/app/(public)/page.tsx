import Link from "next/link";
import { getSiteContent } from "@/lib/server/siteContent";
import { getFeaturedProjects } from "@/lib/server/projects";
import { getMediaForProjects } from "@/lib/server/projectMedia";
import { getPublicTeamProfiles } from "@/lib/server/memberProfiles";
import { Sticker } from "@/components/ui/Sticker";
import { Marquee } from "@/components/ui/Marquee";
import { Barcode } from "@/components/ui/Barcode";
import { Tag } from "@/components/ui/Tag";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { TapeStrip } from "@/components/ui/TapeStrip";
import { NoiseOverlay } from "@/components/ui/NoiseOverlay";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { FloatingShapes } from "@/components/public/FloatingShapes";
import { SURFACES, type SurfaceKey } from "@/lib/shared/palette";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HomePage() {
  console.log("[DEBUG] HomePage: Fetching featured projects");
  const [heroContent, introContent, testimonialsContent, featuredProjects, teamProfiles] =
    await Promise.all([
      getSiteContent("home.hero"),
      getSiteContent("home.intro"),
      getSiteContent("home.testimonials"),
      getFeaturedProjects(6),
      getPublicTeamProfiles(),
    ]);

  const mediaMap = await getMediaForProjects(featuredProjects.map((p) => p.id));

  console.log("[DEBUG] HomePage: Featured projects fetched:", {
    count: featuredProjects.length,
    projects: featuredProjects.map(p => ({ id: p.id, title: p.title, slug: p.slug, is_published: p.is_published, is_featured: p.is_featured, accent: p.accent }))
  });

  return (
    <div className="flex flex-col">
      {/* =========================================================================
          HERO POSTER SECTION (Satisfies all 6 Composition Laws)
          ========================================================================= */}
      <section className="relative overflow-hidden bg-paper px-4 pt-12 pb-20 sm:px-8 sm:pt-20 sm:pb-32 border-b-3 border-ink">
        <NoiseOverlay opacity={0.04} />
        <div className="mx-auto max-w-[1440px] relative">
          {/* Top Right Rotated Sticker */}
          <div className="absolute top-0 right-0 z-20">
            <Sticker rotation={-8} surface="acid">
              {heroContent.sticker}
            </Sticker>
          </div>

          {/* Background Decorative Floating & Rotating Shapes */}
          <FloatingShapes />

          {/* Hero Typography Poster */}
          <div className="relative z-10 pt-8 sm:pt-12">
            {/* Line 1: Solid Ink */}
            <div className="overflow-visible leading-none">
              <h1 className="font-display text-[clamp(4rem,14vw,13rem)] font-black uppercase tracking-[-0.045em] text-ink leading-[0.82]">
                {heroContent.line1}
              </h1>
            </div>

            {/* Line 2: Acid Highlight Block */}
            <div className="my-2 sm:my-4 inline-block bg-acid px-3 py-1 sm:px-6 sm:py-2 border-3 border-ink shadow-[6px_6px_0_0_var(--color-ink)] -rotate-1">
              <span className="font-display text-[clamp(3.5rem,12vw,11.5rem)] font-black uppercase tracking-[-0.045em] text-ink leading-[0.82] block">
                {heroContent.line2}
              </span>
            </div>

            {/* Line 3: Outline Stroke Text overflowing right edge */}
            <div className="overflow-visible whitespace-nowrap leading-none mt-1 sm:mt-2">
              <span
                style={{
                  WebkitTextStroke: "3px var(--color-ink)",
                  color: "transparent",
                }}
                className="font-display text-[clamp(4rem,14vw,13rem)] font-black uppercase tracking-[-0.045em] leading-[0.82] inline-block pr-12"
              >
                {heroContent.line3}
              </span>
            </div>
          </div>

          {/* Density Contrast: Tiny Mono Label Bottom Left */}
          <div className="mt-12 sm:mt-16 flex flex-wrap items-end justify-between gap-6 border-t-3 border-ink pt-6">
            <div className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-ink">
              <span className="text-electric mr-2">●</span>
              {heroContent.metaLabel}
            </div>

            <div className="flex items-center gap-6">
              <div className="font-mono text-xs text-muted uppercase hidden sm:block">
                RADICAL SIMPLICITY // HIGH VOLTAGE
              </div>
              <Barcode height={28} width={130} />
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          MARQUEE SERVICE TICKER & HERO STRIP (Dynamic Featured Commissions)
          ========================================================================= */}
      <section className="bg-acid py-3 text-ink border-b-3 border-ink overflow-hidden">
        <Marquee
          items={[
            ...featuredProjects.map((p) => `★ FEATURED: ${p.title.toUpperCase()}`),
            "WEB ARCHITECTURE",
            "BRAND IDENTITY",
            "PROTOCOL DESIGN",
            "INTERACTIVE EXPERIENCES",
            "SYSTEM SCALING",
            "TYPOGRAPHIC RIGOR",
          ]}
          speed={20}
          surface="acid"
        />
      </section>

      {/* =========================================================================
          MANIFESTO INTRO SECTION (Col 3–10 Offset, Highlight Markers)
          ========================================================================= */}
      <section className="bg-paper px-4 py-20 sm:px-8 sm:py-32 border-b-3 border-ink">
        <div className="mx-auto max-w-[1440px]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-2">
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-muted block mb-2">
                {"//"} 01 MANIFESTO
              </span>
              <div className="h-1 w-12 bg-ink" />
            </div>

            <div className="lg:col-start-3 lg:col-span-9">
              <p className="font-body text-[clamp(1.5rem,2.8vw,2.5rem)] font-medium leading-[1.35] text-ink tracking-tight">
                {renderIntroWithHighlights(
                  introContent.paragraph,
                  introContent.highlights
                )}
              </p>

              <div className="mt-8 flex items-center gap-4">
                <Link
                  href="/team"
                  className="font-mono text-xs font-bold uppercase tracking-widest text-electric underline underline-offset-4 hover:bg-acid hover:text-ink p-1 transition-colors"
                >
                  MEET THE COLLECTIVE →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          FEATURED WORK (Uneven Asymmetric Grid)
          ========================================================================= */}
      <section className="bg-paper px-4 py-20 sm:px-8 sm:py-28 border-b-3 border-ink">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-12 border-b-3 border-ink pb-6">
            <div>
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-muted block">
                {"//"} 02 SELECTED COMMISSIONS
              </span>
              <h2 className="font-display text-4xl sm:text-6xl font-black uppercase tracking-tight text-ink mt-2">
                FEATURED WORK
              </h2>
            </div>
            <Link
              href="/work"
              className="border-2 border-ink bg-paper px-4 py-2 font-mono text-xs font-bold uppercase shadow-[3px_3px_0_0_var(--color-ink)] hover:bg-acid active:translate-x-0.5 active:translate-y-0.5 transition-all"
            >
              VIEW ALL ARCHIVES ({featuredProjects.length}+) →
            </Link>
          </div>

          {featuredProjects.length === 0 ? (
            <div className="border-3 border-ink bg-paper-dark p-12 text-center font-mono text-xs text-muted uppercase">
              No featured commissions currently staged.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {featuredProjects.map((project, index) => {
                // Determine layout span based on index for deliberate asymmetry across 6 projects
                // Row 1: Project 0 (cols 1-7), Project 1 (cols 8-12)
                // Row 2: Project 2 (cols 1-5), Project 3 (cols 6-12)
                // Row 3: Project 4 (cols 1-7), Project 5 (cols 8-12)
                const mod = index % 4;
                let colClass = "lg:col-span-6";
                if (mod === 0) colClass = "lg:col-span-7";
                else if (mod === 1) colClass = "lg:col-span-5";
                else if (mod === 2) colClass = "lg:col-span-5";
                else if (mod === 3) colClass = "lg:col-span-7";

                const accentKey = (project.accent in SURFACES
                  ? project.accent
                  : "acid") as SurfaceKey;
                const accentDef = SURFACES[accentKey];
                const coverUrl = project.cover_url || mediaMap[project.id]?.[0]?.public_url;

                return (
                  <div key={project.id} className={`${colClass} flex flex-col`}>
                    <ScrollReveal staggerIndex={index} className="flex-1 flex flex-col">
                      <Link
                        href={`/work/${project.slug}`}
                        className="group relative flex flex-1 flex-col border-3 border-ink bg-paper shadow-[8px_8px_0_0_var(--color-ink)] hover:translate-x-1.5 hover:translate-y-1.5 hover:shadow-[2px_2px_0_0_var(--color-ink)] transition-all overflow-hidden"
                      >
                        {/* Accent Header Bar */}
                        <div
                          className="h-4 w-full border-b-2 border-ink flex items-center justify-between px-3"
                          style={{ backgroundColor: accentDef.bg }}
                        >
                          <div className="h-1.5 w-1.5 rounded-full bg-ink" />
                          <span className="font-mono text-[9px] font-bold tracking-widest text-ink uppercase">
                            {project.category || "CASE"}
                          </span>
                        </div>

                        {/* Project Image Box */}
                        <div className="relative aspect-[16/10] sm:aspect-[4/3] w-full border-b-3 border-ink bg-ink/5 overflow-hidden">
                          {coverUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={coverUrl}
                              alt={project.title}
                              className="h-full w-full object-cover grayscale contrast-125 group-hover:grayscale-0 transition-all duration-300"
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center font-display text-4xl font-black text-ink/10">
                              NEO
                            </div>
                          )}

                          {/* Tape Strip motif on third project */}
                          {index % 3 === 0 && (
                            <div className="absolute -top-3 -right-6 z-10">
                              <TapeStrip rotation={24} width={110} />
                            </div>
                          )}
                        </div>

                        {/* Content Details */}
                        <div className="p-6 flex flex-1 flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <Tag surface={accentKey} size="sm">
                                {project.category || "DIGITAL"}
                              </Tag>
                              {project.year && (
                                <span className="font-mono text-xs font-bold text-muted">
                                  {"//"} {project.year}
                                </span>
                              )}
                            </div>

                            <h3 className="font-display text-2xl sm:text-3xl font-black uppercase text-ink tracking-tight group-hover:text-electric transition-colors">
                              {project.title}
                            </h3>

                            {project.subtitle && (
                              <p className="font-mono text-xs text-muted uppercase mt-1">
                                {project.subtitle}
                              </p>
                            )}

                            {project.summary && (
                              <p className="font-body text-sm text-ink/80 mt-4 line-clamp-2">
                                {project.summary}
                              </p>
                            )}
                          </div>

                          <div className="mt-6 flex items-center justify-between border-t-2 border-ink pt-3 font-mono text-xs font-bold">
                            <span className="text-muted">
                              CLIENT: {project.client_name || "CONFIDENTIAL"}
                            </span>
                            <span className="text-electric group-hover:underline">
                              EXPLORE →
                            </span>
                          </div>
                        </div>
                      </Link>
                    </ScrollReveal>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* =========================================================================
          CLIENT TESTIMONIALS (Neo-Brutalist Endorsement Dossier)
          ========================================================================= */}
      {testimonialsContent && testimonialsContent.items && testimonialsContent.items.length > 0 && (
        <section className="bg-paper px-4 py-20 sm:px-8 sm:py-28 border-b-3 border-ink relative overflow-hidden">
          <div className="mx-auto max-w-[1440px]">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-12 border-b-3 border-ink pb-6">
              <div>
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-muted block">
                  {testimonialsContent.sectionTag || "// 03 CLIENT ENDORSEMENTS"}
                </span>
                <h2 className="font-display text-4xl sm:text-6xl font-black uppercase tracking-tight text-ink mt-2">
                  {testimonialsContent.headline || "DISPATCHES FROM THE FRONTLINE"}
                </h2>
              </div>
              {testimonialsContent.subheading && (
                <p className="font-mono text-xs font-bold text-muted uppercase max-w-md">
                  {testimonialsContent.subheading}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {testimonialsContent.items.map((testimonial, index) => {
                let colClass = "lg:col-span-6";
                if (testimonialsContent.items.length === 3) {
                  if (index === 0) colClass = "lg:col-span-7";
                  else if (index === 1) colClass = "lg:col-span-5";
                  else colClass = "lg:col-span-12";
                } else {
                  const mod = index % 3;
                  if (mod === 0) colClass = "lg:col-span-7";
                  else if (mod === 1) colClass = "lg:col-span-5";
                  else colClass = "lg:col-span-12";
                }

                const accentKey = (testimonial.accent in SURFACES
                  ? testimonial.accent
                  : "acid") as SurfaceKey;
                const accentDef = SURFACES[accentKey];

                return (
                  <div key={testimonial.id || index} className={`${colClass} flex flex-col`}>
                    <ScrollReveal staggerIndex={index} className="flex-1 flex flex-col">
                      <div className="group relative flex flex-1 flex-col border-3 border-ink bg-paper shadow-[8px_8px_0_0_var(--color-ink)] hover:translate-x-1.5 hover:translate-y-1.5 hover:shadow-[2px_2px_0_0_var(--color-ink)] transition-all overflow-hidden p-6 sm:p-8">
                        {/* Accent Header Bar */}
                        <div
                          className="h-3.5 w-full border-b-2 border-ink -mt-6 -mx-6 mb-6 sm:-mt-8 sm:-mx-8 sm:mb-8"
                          style={{ backgroundColor: accentDef.bg, width: "calc(100% + 4rem)" }}
                        />

                        {/* Top Meta Line: Tag and Rating */}
                        <div className="flex items-center justify-between gap-2 mb-6">
                          <Tag surface={accentKey} size="sm">
                            {testimonial.company || "CLIENT DOSSIER"}
                          </Tag>
                          <span className="font-mono text-xs font-bold tracking-wider text-ink">
                            ★ {testimonial.rating || "5.0"} <span className="text-muted hidden sm:inline">VERIFIED</span>
                          </span>
                        </div>

                        {/* Large Quote */}
                        <blockquote className="flex-1">
                          <p className="font-display text-xl sm:text-2xl lg:text-3xl font-black uppercase text-ink leading-[1.25] tracking-tight group-hover:text-electric transition-colors">
                            &ldquo;{testimonial.quote}&rdquo;
                          </p>
                        </blockquote>

                        {/* Bottom Author & Barcode Info */}
                        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t-2 border-ink pt-4 font-mono text-xs">
                          <div>
                            <div className="font-bold text-ink uppercase tracking-wider">
                              {testimonial.author}
                            </div>
                            <div className="text-[11px] text-muted uppercase mt-0.5">
                              {testimonial.role} {"//"} {testimonial.company}
                            </div>
                          </div>
                          <Barcode height={22} width={100} />
                        </div>
                      </div>
                    </ScrollReveal>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* =========================================================================
          TEAM STRIP (Flush on Ink)
          ========================================================================= */}
      <section className="bg-ink text-paper px-4 py-16 sm:px-8 sm:py-24 border-b-3 border-ink overflow-hidden">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10 border-b-2 border-paper/20 pb-4">
            <div>
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-acid block">
                {"//"} 04 TALENT ROSTER
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-black uppercase tracking-tight text-paper mt-1">
                THE COLLECTIVE
              </h2>
            </div>
            <Link
              href="/team"
              className="border-2 border-paper bg-ink px-4 py-2 font-mono text-xs font-bold uppercase text-paper shadow-[3px_3px_0_0_var(--color-paper)] hover:bg-paper hover:text-ink transition-all"
            >
              FULL ROSTER ({teamProfiles.length}) →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {teamProfiles.map((member) => (
              <Link
                key={member.member_id}
                href="/team"
                className="group flex flex-col items-center text-center p-4 border-2 border-paper/30 bg-ink hover:border-acid hover:bg-paper/5 transition-all"
              >
                <div className="mb-3 border-2 border-paper group-hover:border-acid transition-colors">
                  <Avatar
                    src={member.avatar_url ?? undefined}
                    alt={member.display_name}
                    name={member.display_name}
                    size="lg"
                  />
                </div>
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-paper group-hover:text-acid transition-colors truncate w-full">
                  {member.display_name}
                </span>
                {member.headline && (
                  <span className="font-mono text-[10px] text-paper/60 uppercase truncate w-full mt-1">
                    {member.headline}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          CTA BAND (Full-bleed Flare block, maximum scale display type)
          ========================================================================= */}
      <section className="relative overflow-hidden bg-flare text-ink px-4 py-20 sm:px-8 sm:py-32 border-b-3 border-ink">
        <NoiseOverlay opacity={0.05} />
        <div className="mx-auto max-w-[1440px] text-center relative z-10">
          <span className="inline-block border-2 border-ink bg-ink px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-paper mb-6">
            COMMISSION INITIATION
          </span>
          <h2 className="font-display text-[clamp(2.75rem,8vw,7.5rem)] font-black uppercase tracking-[-0.04em] leading-[0.88] text-ink max-w-5xl mx-auto">
            REFUSE TO BE BORING.
          </h2>
          <p className="mt-6 font-mono text-sm sm:text-base font-bold uppercase text-ink max-w-xl mx-auto">
            WE ARCHITECT DIGITAL FLAGSHIPS THAT COMMAND ATTENTION.
          </p>
          <div className="mt-10">
            <Button
              href="/contact"
              surface="acid"
              size="lg"
              className="text-base sm:text-xl px-8 py-4 shadow-[6px_6px_0_0_var(--color-ink)]"
            >
              START A PROJECT →
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

/**
 * Helper that wraps specified phrases with marker highlight boxes
 */
function renderIntroWithHighlights(paragraph: string, highlights: string[]) {
  if (!highlights || highlights.length === 0) return paragraph;

  // Build a regex that matches any of the highlight strings
  const escaped = highlights.map((h) =>
    h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  );
  const regex = new RegExp(`(${escaped.join("|")})`, "gi");

  const parts = paragraph.split(regex);
  return parts.map((part, i) => {
    const isHighlight = highlights.some(
      (h) => h.toLowerCase() === part.toLowerCase()
    );
    if (isHighlight) {
      return (
        <mark
          key={i}
          className="bg-acid text-ink px-1.5 py-0.5 font-bold border border-ink inline-block mx-0.5"
        >
          {part}
        </mark>
      );
    }
    return part;
  });
}
