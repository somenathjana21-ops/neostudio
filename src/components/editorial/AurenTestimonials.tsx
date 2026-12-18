"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { SiteContentMap } from "@/lib/shared/content";
import type { EditorialProjectView } from "@/lib/server/editorialProjects";
import { MediaPlate } from "./MediaPlate";

type TestimonialItem = SiteContentMap["home.testimonials"]["items"][number];

interface AurenTestimonialsProps {
  items: TestimonialItem[];
  /** Real project covers used cleanly as editorial visual plates alongside quotes. */
  projects: EditorialProjectView[];
}

/**
 * Auren "What our clients say" section: two-tone display heading and circular
 * white arrow controls on the left, crisp sharp-cornered white slider card on
 * the right with smooth horizontal transitions.
 */
export function AurenTestimonials({ items, projects }: AurenTestimonialsProps) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);

  if (items.length === 0) return null;

  const current = items[index] ?? items[0];
  const plateProject =
    projects.length > 0 ? projects[index % projects.length] : null;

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
        {/* Left column (~38%): two-tone heading + circular white slider arrows */}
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

        {/* Right column (~60%): crisp sharp-cornered white testimonial slider card */}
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
              {/* Left visual plate inside card (real project cover or tonal index plate) */}
              <div className="sm:col-span-5">
                {plateProject ? (
                  <div className="h-full min-h-[220px] w-full overflow-hidden bg-ed-stone">
                    <MediaPlate
                      src={plateProject.coverUrl}
                      alt={plateProject.coverAlt}
                      title={plateProject.title}
                      width={plateProject.coverWidth}
                      height={plateProject.coverHeight}
                      slotAspect="auto"
                      cover
                      sizes="(max-width: 639px) 100vw, 24vw"
                      className="h-full w-full"
                    />
                  </div>
                ) : (
                  <div className="flex h-full min-h-[220px] items-end bg-ed-stone p-4">
                    <span className="font-mono text-[11px] tabular-nums text-ed-ink-muted">
                      {String(index + 1).padStart(2, "0")}
                    </span>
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
                    {current.quote}
                  </blockquote>
                </div>

                <div className="mt-10 pt-4">
                  <p className="text-[14px] font-medium tracking-[-0.01em] text-ed-ink">
                    {current.author}
                  </p>
                  {(current.role || current.company) && (
                    <p className="mt-0.5 text-[12px] text-ed-ink-muted">
                      {[current.role, current.company].filter(Boolean).join(", ")}
                    </p>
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
