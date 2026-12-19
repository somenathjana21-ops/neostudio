import Link from "next/link";
import { getSiteContent } from "@/lib/server/siteContent";
import { FooterCtaBand } from "./FooterCtaBand";

export async function EditorialFooter() {
  const [cta, blurb] = await Promise.all([
    getSiteContent("footer.cta"),
    getSiteContent("contact.blurb"),
  ]);

  const year = cta.year.trim() || String(new Date().getFullYear());
  const cleanEmail = blurb.email.trim();
  const cleanLocation = blurb.location.trim();

  return (
    <footer className="ed-focus-dark relative overflow-hidden bg-ed-obsidian text-ed-paper">
      <div className="mx-auto max-w-[1600px] px-4 pt-14 pb-6 sm:px-6 lg:px-8 lg:pt-20">
        <FooterCtaBand email={cleanEmail} />

        {/* Clean horizontal navigation row (internal /login intentionally excluded) */}
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-x-7 gap-y-1 text-[13px] font-medium tracking-[-0.01em]"
          >
            <Link
              href="/work"
              className="inline-flex min-h-[44px] items-center text-ed-paper transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
            >
              Work
            </Link>
            <Link
              href="/#services"
              className="inline-flex min-h-[44px] items-center text-ed-paper transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
            >
              Services
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center text-ed-paper transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
            >
              Studio
            </Link>
            <Link
              href="/team"
              className="inline-flex min-h-[44px] items-center text-ed-paper transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
            >
              Team
            </Link>
            <Link
              href="/testimonials"
              className="inline-flex min-h-[44px] items-center text-ed-paper transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
            >
              Testimonials
            </Link>
          </nav>

          <Link
            href="/contact"
            className="inline-flex min-h-[44px] items-center text-[13px] font-medium tracking-[-0.01em] text-ed-paper transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
          >
            Start a project ↗
          </Link>
        </div>

        {/* Quiet metadata sub-row */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-ed-hairline-dark pt-5 text-[11px] font-medium tracking-[0.02em] text-ed-paper-muted">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <span>© {year} NEOSTUDIO</span>
            {cleanLocation && <span>{cleanLocation}</span>}
          </div>
          {cleanEmail && (
            <a
              href={`mailto:${cleanEmail}`}
              className="inline-flex min-h-[44px] items-center text-ed-paper-muted transition-colors hover:text-ed-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
            >
              {cleanEmail}
            </a>
          )}
        </div>
      </div>

      {/* Monumental edge-to-edge lowercase watermark */}
      <div
        aria-hidden="true"
        className="mt-6 select-none overflow-hidden px-1 sm:mt-10 lg:mt-14"
      >
        <p className="-mb-[0.16em] w-full text-center font-ed-sans text-[clamp(4.6rem,20.8vw,22rem)] font-semibold leading-[0.8] tracking-[-0.055em] text-ed-watermark">
          neostudio
        </p>
      </div>
    </footer>
  );
}
