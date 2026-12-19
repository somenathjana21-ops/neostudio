"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { SiteContentMap } from "@/lib/shared/content";
import type { EditorialProjectView } from "@/lib/server/editorialProjects";
import { MediaPlate } from "./MediaPlate";

type TestimonialItem = SiteContentMap["home.testimonials"]["items"][number];

interface AurenTestimonialsProps {
  items: TestimonialItem[];
  /** Published projects matched strictly by client/company name (never random). */
  projects: EditorialProjectView[];
}

function normalizeMatchText(value: string | null | undefined): string {
  return (value ?? "")
    .toLowerCase()
    .replace(/\b(pvt|ltd|company|inc|llc|co|studio|media)\b/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function matchProjectForTestimonial(
  item: TestimonialItem,
  projects: EditorialProjectView[],
): EditorialProjectView | null {
  const companyNorm = normalizeMatchText(item.company);
  if (companyNorm.length < 4) return null;

  return (
    projects.find((p) => {
      const clientNorm = normalizeMatchText(p.clientName);
      const titleNorm = normalizeMatchText(p.title);
      return (
        (clientNorm.length >= 4 &&
          (clientNorm.includes(companyNorm) || companyNorm.includes(clientNorm))) ||
        (titleNorm.length >= 4 &&
          (titleNorm.includes(companyNorm) || companyNorm.includes(titleNorm)))
      );
    }) ?? null
  );
}

/**
 * Auren "What our clients say" section: matches each quote only to its real
 * corresponding case study; otherwise renders an honest typographic client plate.
 */
export function AurenTestimonials({ items, projects }: AurenTestimonialsProps) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);

  if (items.length === 0) return null;

  const current = items[index] ?? items[0];
  const matchedProject = matchProjectForTestimonial(current, projects);

  const go = (dir: 1 | -1) => {
    setDirection(dir);
    setIndex((prev) => (prev + dir + items.length) % items.length);
  };

  return (
    <section
      aria-label="Client testimonials"
      className="bg-ed-paper pt-8 pb-24 text-ed-ink sm:pb-32 lg:pb-40"
    >
      <div className="mx-auto grid max-w-[1600px] gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:items-stretch lg:gap-8 lg:px-8">
        {/* Left column (~38%): two-tone heading + circular slider arrows */}
        <div className="flex flex-col justify-between lg:col-span-4">
          <h2 className="auren-heading text-[clamp(2.5rem,4.6vw,3.9rem)] leading-[1.02]">
            <span className="block text-ed-ink">What our</span>{" "}
            <span className="block">
              <span className="text-ed-ink">clients </span>
              <span className="text-ed-ink-display-muted">say</span>
            </span>
          </h2>

          {items.length > 1 && (
            <div className="mt-10 flex items-center gap-3 lg:mt-0">
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous testimonial"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ed-hairline-light bg-ed-pure text-ed-ink transition-colors hover:bg-ed-obsidian hover:text-ed-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next testimonial"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ed-hairline-light bg-ed-pure text-ed-ink transition-colors hover:bg-ed-obsidian hover:text-ed-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="ml-2 font-mono text-[11px] tabular-nums text-ed-ink-muted">
                {String(index + 1).padStart(2, "0")} /{" "}
                {String(items.length).padStart(2, "0")}
              </span>
            </div>
          )}
        </div>

        {/* Right column (~60%): crisp sharp-cornered testimonial slider card */}
        <div className="overflow-hidden bg-ed-pure lg:col-span-7 lg:col-start-6">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.article
              key={`${current.id}-${index}`}
              initial={{ opacity: 0.4, x: direction * 22 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -18 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="grid min-h-[340px] gap-6 bg-ed-pure p-5 sm:grid-cols-12 sm:p-6"
            >
              {/* Left visual plate: real matched project cover OR honest typographic plate */}
              <div className="sm:col-span-5">
                {matchedProject ? (
                  <Link
                    href={`/work/${matchedProject.slug}`}
                    className="group block h-full min-h-[220px] w-full overflow-hidden bg-ed-stone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink"
                  >
                    <MediaPlate
                      src={matchedProject.coverUrl}
                      alt={matchedProject.coverAlt}
                      title={matchedProject.title}
                      width={matchedProject.coverWidth}
                      height={matchedProject.coverHeight}
                      slotAspect="auto"
                      cover
                      sizes="(max-width: 639px) 100vw, 24vw"
                      className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </Link>
                ) : (
                  <div className="flex h-full min-h-[220px] flex-col justify-between bg-ed-stone p-5">
                    <span className="font-mono text-[11px] tabular-nums tracking-[0.12em] text-ed-ink-muted">
                      {String(index + 1).padStart(2, "0")} / CLIENT NOTE
                    </span>
                    <div>
                      <p className="font-ed-sans text-xl font-medium leading-tight tracking-[-0.025em] text-ed-ink">
                        {current.company.trim() || current.author.trim()}
                      </p>
                      {current.rating?.trim() && (
                        <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.1em] text-ed-ink-muted">
                          Rated {current.rating.trim()} / 5.0
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Right quote + attribution */}
              <div className="flex flex-col justify-between py-1 sm:col-span-7 sm:pl-2">
                <div>
                  <span
                    aria-hidden="true"
                    className="block font-ed-sans text-4xl leading-none text-ed-ink-muted"
                  >
                    “
                  </span>
                  <blockquote className="mt-3 font-ed-sans text-[clamp(1.05rem,1.4vw,1.25rem)] font-medium leading-[1.38] tracking-[-0.015em] text-ed-ink">
                    {current.quote.trim()}
                  </blockquote>
                </div>

                <div className="mt-10 flex flex-wrap items-end justify-between gap-4 pt-4">
                  <div>
                    <p className="text-[14px] font-medium tracking-[-0.01em] text-ed-ink">
                      {current.author.trim()}
                    </p>
                    {(current.role.trim() || current.company.trim()) && (
                      <p className="mt-0.5 text-[12px] text-ed-ink-muted">
                        {[current.role.trim(), current.company.trim()]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                  </div>
                  {matchedProject && (
                    <Link
                      href={`/work/${matchedProject.slug}`}
                      className="inline-flex min-h-[44px] items-center text-[12px] font-medium text-ed-ink underline decoration-ed-hairline-light underline-offset-4 hover:decoration-ed-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink"
                    >
                      View case study ↗
                    </Link>
                  )}
                </div>
              </div>
            </motion.article>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
