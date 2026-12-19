import Link from "next/link";
import { getSiteContent } from "@/lib/server/siteContent";
import { getCachedPublishedEditorialProjects } from "@/lib/server/editorialProjects";
import { AurenTestimonials } from "@/components/editorial/AurenTestimonials";
import { QuoteLedger } from "@/components/editorial/QuoteLedger";

export const revalidate = 3600;

export const metadata = {
  title: "Client Testimonials — NEOSTUDIO",
  description:
    "Client feedback from founders, directors, and teams who worked with NEOSTUDIO on web, brand, packaging, and launch creative.",
  alternates: {
    canonical: "/testimonials",
  },
};

export default async function TestimonialsPage() {
  const [testimonialsContent, all] = await Promise.all([
    getSiteContent("home.testimonials"),
    getCachedPublishedEditorialProjects(),
  ]);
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
                <span className="text-ed-ink-display-muted">clients we shipped for.</span>
              </h1>
            </div>
            <div className="lg:col-span-4 lg:pb-2">
              <p className="auren-eyebrow text-ed-ink-muted">
                {String(items.length).padStart(2, "0")}{" "}
                {items.length === 1 ? "endorsement" : "endorsements"}
              </p>
              <p className="mt-4 max-w-[38ch] text-[15px] leading-[1.5] text-ed-ink-muted">
                {subheading && !/venture partners/i.test(subheading)
                  ? subheading
                  : "Direct feedback from founders, directors, and teams we have shipped work for."}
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
    </div>
  );
}
