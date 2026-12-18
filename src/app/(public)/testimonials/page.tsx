import Link from "next/link";
import { getSiteContent } from "@/lib/server/siteContent";
import { listPublishedProjects } from "@/lib/server/projects";
import { enrichProjects } from "@/lib/server/editorialProjects";
import { AurenTestimonials } from "@/components/editorial/AurenTestimonials";
import { QuoteLedger } from "@/components/editorial/QuoteLedger";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Client Testimonials — NEOSTUDIO",
  description:
    "Verified client endorsements, executive reviews, and dispatches from shipped engagements.",
};

export default async function TestimonialsPage() {
  const [testimonialsContent, allRaw] = await Promise.all([
    getSiteContent("home.testimonials"),
    listPublishedProjects(),
  ]);
  const all = await enrichProjects(allRaw);
  const { items, subheading } = testimonialsContent;

  return (
    <div className="bg-ed-paper text-ed-ink">
      <section aria-label="Client testimonials" className="bg-ed-paper">
        <div className="mx-auto max-w-[1600px] px-4 pt-14 pb-10 sm:px-6 sm:pt-20 sm:pb-14 lg:px-8 lg:pt-24">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-8">
            <div className="lg:col-span-8">
              <p className="auren-eyebrow text-ed-ink-muted">Client words</p>
              <h1 className="auren-display-tight mt-5 text-[clamp(3.2rem,8.5vw,7.75rem)] text-ed-ink">
                Words from
                <br />
                <span className="text-ed-ink-display-muted">founders we shipped for.</span>
              </h1>
            </div>
            <div className="lg:col-span-4 lg:pb-2">
              <p className="auren-eyebrow text-ed-ink-muted">
                {String(items.length).padStart(2, "0")}{" "}
                {items.length === 1 ? "endorsement" : "endorsements"}
              </p>
              <p className="mt-4 max-w-[38ch] text-[15px] leading-[1.5] text-ed-ink-muted">
                {subheading ||
                  "Verified notes from venture partners and founders we shipped for."}
              </p>
            </div>
          </div>
          <div className="mt-12 border-t border-ed-hairline-light" />
        </div>
      </section>

      {items.length > 0 ? (
        <>
          <AurenTestimonials items={items} projects={all} />
          <div className="bg-ed-stone">
            <QuoteLedger items={items} showEyebrow={false} />
          </div>
        </>
      ) : (
        <section aria-label="Client words" className="bg-ed-paper text-ed-ink">
          <div className="mx-auto max-w-[1600px] px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
            <div className="border-y border-ed-hairline-light py-12">
              <p className="auren-heading text-2xl">
                No client notes are published yet.
              </p>
              <p className="mt-2 text-sm text-ed-ink-muted">
                Browse the selected work archive while we gather the next round
                of notes.
              </p>
              <Link
                href="/work"
                className="mt-6 inline-flex min-h-[44px] items-center text-[13px] font-medium text-ed-ink underline decoration-ed-hairline-light underline-offset-4 hover:decoration-ed-ink"
              >
                Selected work ↗
              </Link>
            </div>
          </div>
        </section>
      )}

      <section className="ed-focus-dark bg-ed-obsidian text-ed-paper">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-end justify-between gap-8 px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div>
            <p className="auren-eyebrow text-ed-paper-muted">
              A good fit starts with a clear brief
            </p>
            <h2 className="auren-heading mt-4 max-w-[18ch] text-[clamp(2.2rem,5vw,4.5rem)] text-ed-paper">
              Put the problem in front of us.
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/contact"
              className="inline-flex min-h-[44px] items-center rounded-full bg-ed-pure px-6 text-[13px] font-medium text-ed-ink transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
            >
              Start a project ↗
            </Link>
            <Link
              href="/work"
              className="inline-flex min-h-[44px] items-center rounded-full border border-ed-hairline-dark px-6 text-[13px] font-medium text-ed-paper transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
            >
              Selected work
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
