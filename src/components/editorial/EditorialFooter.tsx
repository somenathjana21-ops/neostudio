import Link from "next/link";
import { getSiteContent } from "@/lib/server/siteContent";
import { QuickInquiryForm } from "./QuickInquiryForm";

export async function EditorialFooter() {
  const [cta, blurb] = await Promise.all([
    getSiteContent("footer.cta"),
    getSiteContent("contact.blurb"),
  ]);

  return (
    <footer className="bg-ed-obsidian text-ed-paper">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-4 py-20 sm:px-8 lg:grid-cols-2">
        <div>
          <h2 className="font-ed-serif text-5xl leading-[1.02] sm:text-6xl">
            {cta.headline}
          </h2>
          <p className="mt-5 max-w-md text-ed-paper-muted">{cta.subheading}</p>
          <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.14em] text-ed-paper-muted">
            {blurb.location} · {blurb.email}
          </p>
        </div>
        <QuickInquiryForm />
      </div>

      <div className="border-t border-ed-hairline-dark">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-8">
          <span className="text-sm font-semibold tracking-tight">NEOSTUDIO</span>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.14em]">
            <Link href="/work" className="inline-flex min-h-[44px] items-center hover:text-ed-acid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid">Work</Link>
            <Link href="/team" className="inline-flex min-h-[44px] items-center hover:text-ed-acid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid">Team</Link>
            <Link href="/contact" className="inline-flex min-h-[44px] items-center hover:text-ed-acid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid">Contact</Link>
            <Link href="/login" className="inline-flex min-h-[44px] items-center text-ed-paper-muted hover:text-ed-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid">Panel ↗</Link>
          </nav>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-paper-muted">
            © {cta.year} NEOSTUDIO
          </span>
        </div>
      </div>
    </footer>
  );
}
