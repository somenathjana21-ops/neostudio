import Link from "next/link";
import { getSiteContent } from "@/lib/server/siteContent";
import { QuoteLedger } from "@/components/editorial/QuoteLedger";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Client Testimonials — NEOSTUDIO",
  description:
    "Verified client endorsements, executive reviews, and dispatches from the frontline.",
};

export default async function TestimonialsPage() {
  const testimonialsContent = await getSiteContent("home.testimonials");
  const { items, subheading } = testimonialsContent;

  return (
    <div className="bg-ed-paper text-ed-ink">
      <section aria-label="Client testimonials" className="bg-ed-paper">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-4 pt-14 pb-10 sm:px-8 sm:pt-20 sm:pb-12 lg:grid-cols-12 lg:gap-8 lg:pt-24 lg:pb-14">
          <div className="lg:col-span-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted">
              Client words
            </p>
            <h1 className="mt-5 max-w-[14ch] font-ed-serif text-[clamp(3.25rem,8vw,7.5rem)] leading-[0.94]">
              Words from <em className="italic">founders</em> we shipped for.
            </h1>
          </div>
          <div className="self-end lg:col-span-4 lg:pb-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted">
              {items.length}{" "}
              {items.length === 1 ? "endorsement" : "endorsements"}
            </p>
            <p className="mt-5 max-w-[38ch] font-mono text-[11px] uppercase leading-relaxed tracking-[0.14em] text-ed-ink-muted">
              {subheading ||
                "Verified notes from venture partners and founders we shipped for."}
            </p>
          </div>
        </div>
      </section>

      {items.length > 0 ? (
        <QuoteLedger items={items} showEyebrow={false} />
      ) : (
        <section
          aria-label="Client words"
          className="bg-ed-paper text-ed-ink"
        >
          <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-8 sm:py-28">
            <div className="border-y border-ed-hairline-light py-12">
              <p className="font-ed-serif text-2xl">
                No client notes are published yet.
              </p>
              <p className="mt-2 text-sm text-ed-ink-muted">
                Browse the selected work archive while we gather the next round
                of notes.
              </p>
              <Link
                href="/work"
                className="mt-6 inline-flex min-h-[44px] items-center font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink underline decoration-ed-hairline-light underline-offset-4 hover:decoration-ed-ink"
              >
                Selected work ↗
              </Link>
            </div>
          </div>
        </section>
      )}

      <section className="ed-focus-dark bg-ed-cobalt text-ed-paper">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-8 px-4 py-16 sm:px-8 sm:py-20">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-cobalt-muted">
              A good fit starts with a hard brief
            </p>
            <h2 className="mt-4 max-w-[18ch] font-ed-serif text-[clamp(2.25rem,5vw,4.75rem)] leading-[0.98]">
              Put the problem in front of us.
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/contact"
              className="inline-flex min-h-[44px] items-center rounded-full bg-ed-paper px-6 text-sm font-medium text-ed-cobalt transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
            >
              Start a project ↗
            </Link>
            <Link
              href="/work"
              className="inline-flex min-h-[44px] items-center rounded-full border border-ed-paper px-6 text-sm font-medium text-ed-paper transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
            >
              Selected work
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
