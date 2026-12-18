import Link from "next/link";
import { getSiteContent } from "@/lib/server/siteContent";
import { FooterInquiryBand } from "./FooterInquiryBand";

export async function EditorialFooter() {
  const [cta, blurb] = await Promise.all([
    getSiteContent("footer.cta"),
    getSiteContent("contact.blurb"),
  ]);

  return (
    <footer className="ed-focus-dark border-t border-ed-hairline-dark bg-ed-obsidian text-ed-paper">
      <FooterInquiryBand
        headline={cta.headline}
        subheading={cta.subheading}
        location={blurb.location}
        email={blurb.email}
      />

      <div>
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-8">
          <span className="text-sm font-semibold tracking-tight">NEOSTUDIO</span>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.14em]">
            <Link href="/work" className="inline-flex min-h-[44px] items-center hover:text-ed-acid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid">Work</Link>
            <Link href="/team" className="inline-flex min-h-[44px] items-center hover:text-ed-acid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid">Team</Link>
            <Link href="/contact" className="inline-flex min-h-[44px] items-center hover:text-ed-acid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid">Contact</Link>
            <Link href="/login" className="inline-flex min-h-[44px] items-center text-ed-paper-muted hover:text-ed-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid">Panel ↗</Link>
          </nav>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-paper-muted">
            © {cta.year.trim() || new Date().getFullYear()} NEOSTUDIO
          </span>
        </div>
      </div>
    </footer>
  );
}
