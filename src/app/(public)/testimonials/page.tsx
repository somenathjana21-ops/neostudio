import Link from "next/link";
import { getSiteContent } from "@/lib/server/siteContent";
import { Tag } from "@/components/ui/Tag";
import { Barcode } from "@/components/ui/Barcode";
import { Button } from "@/components/ui/Button";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { SURFACES, type SurfaceKey } from "@/lib/shared/palette";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Client Testimonials — NEOSTUDIO",
  description: "Verified client endorsements, executive reviews, and dispatches from the frontline.",
};

export default async function TestimonialsPage() {
  const testimonialsContent = await getSiteContent("home.testimonials");

  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Testimonials Header Banner */}
      <section className="border-b-3 border-ink px-4 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-muted block mb-2">
                {testimonialsContent.sectionTag || "// 03 CLIENT ENDORSEMENTS"}
              </span>
              <h1 className="font-display text-4xl sm:text-7xl lg:text-8xl font-black uppercase tracking-tight text-ink">
                TESTIMONIALS
              </h1>
              <p className="mt-2 font-mono text-xs sm:text-sm text-muted uppercase tracking-wider max-w-2xl">
                {testimonialsContent.subheading ||
                  "VERIFIED ENDORSEMENTS FROM VENTURE PARTNERS AND FOUNDERS WHO REFUSED TO BE BORING."}
              </p>
            </div>

            <div className="hidden sm:block">
              <Barcode height={36} width={160} />
            </div>
          </div>
        </div>
      </section>

      {/* Testimonial Cards Grid */}
      <section className="px-4 py-12 sm:px-8 sm:py-20 border-b-3 border-ink">
        <div className="mx-auto max-w-[1440px]">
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

      {/* Bottom CTA Band */}
      <section className="bg-acid text-ink border-b-3 border-ink px-4 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-[1440px] text-center">
          <h2 className="font-display text-3xl sm:text-5xl font-black uppercase tracking-tight text-ink mb-4">
            READY TO BUILD YOUR FLAGSHIP?
          </h2>
          <p className="font-mono text-xs sm:text-sm font-bold uppercase text-ink max-w-xl mx-auto mb-8">
            WE OPERATE ASYNCHRONOUSLY WORLDWIDE. ZERO BUREAUCRACY, 100% CRAFT.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Button href="/contact" surface="ink" size="lg">
              START A PROJECT →
            </Button>
            <Link
              href="/"
              className="border-2 border-ink bg-paper px-6 py-3 font-mono text-xs font-bold uppercase text-ink shadow-[4px_4px_0_0_var(--color-ink)] hover:bg-paper-dark"
            >
              ← RETURN HOME
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
