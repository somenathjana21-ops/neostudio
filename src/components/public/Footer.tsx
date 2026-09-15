import Link from "next/link";
import { Barcode } from "@/components/ui/Barcode";
import { Button } from "@/components/ui/Button";
import { NoiseOverlay } from "@/components/ui/NoiseOverlay";
import { getSiteContent } from "@/lib/server/siteContent";

export async function Footer() {
  const cta = await getSiteContent("footer.cta");

  return (
    <footer className="border-t-3 border-ink bg-ink text-paper">
      {/* Big Display CTA Band */}
      <div className="relative overflow-hidden border-b-3 border-paper/20 px-4 py-16 sm:px-8 sm:py-24">
        <NoiseOverlay opacity={0.04} />
        <div className="mx-auto max-w-[1440px] relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-acid mb-4 block">
                {"//"} INITIATION DIRECTIVE
              </span>
              <h2 className="font-display text-4xl sm:text-7xl lg:text-8xl font-black uppercase tracking-tight leading-none text-paper">
                {cta.headline}
              </h2>
              <p className="mt-6 max-w-2xl font-body text-base sm:text-xl text-paper/80 leading-relaxed">
                {cta.subheading}
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-col items-start lg:items-end">
              <Button href="/contact" surface="acid" size="lg" className="text-base sm:text-lg">
                {cta.buttonText} →
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Repeat & Barcode Motif */}
      <div className="px-4 py-12 sm:px-8">
        <div className="mx-auto max-w-[1440px] grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="border-2 border-paper bg-paper px-2 py-0.5 font-display text-base font-black text-ink">
                NEO
              </span>
              <span className="font-display text-base font-black tracking-tight text-paper">
                STUDIO
              </span>
            </div>
            <p className="font-mono text-xs text-paper/70 leading-relaxed uppercase">
              AUTONOMOUS COLLECTIVE OF DIGITAL ARCHITECTS & VISUAL DIRECTORS.
            </p>
          </div>

          {/* Sitemaps */}
          <div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-paper/50 mb-3">
              DISCIPLINES
            </h3>
            <ul className="space-y-2 font-mono text-xs">
              <li>
                <Link href="/work?category=web" className="hover:text-acid transition-colors">
                  WEB ARCHITECTURE
                </Link>
              </li>
              <li>
                <Link href="/work?category=identity" className="hover:text-acid transition-colors">
                  BRAND PROTOCOLS
                </Link>
              </li>
              <li>
                <Link href="/work?category=protocol" className="hover:text-acid transition-colors">
                  SYSTEM DESIGN
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-paper/50 mb-3">
              INDEX
            </h3>
            <ul className="space-y-2 font-mono text-xs">
              <li>
                <Link href="/work" className="hover:text-acid transition-colors">
                  SELECTED WORK
                </Link>
              </li>
              <li>
                <Link href="/testimonials" className="hover:text-acid transition-colors">
                  TESTIMONIALS
                </Link>
              </li>
              <li>
                <Link href="/team" className="hover:text-acid transition-colors">
                  COLLECTIVE ROSTER
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-acid transition-colors">
                  START A PROJECT
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-paper/40 hover:text-paper transition-colors">
                  PANEL ACCESS ↗
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col justify-between items-start sm:items-end">
            <Barcode height={32} width={140} className="invert opacity-80" />
            <div className="mt-4 font-mono text-[11px] text-paper/50 uppercase sm:text-right">
              <div>SYS.V1 // ASYNC WORKFLOW</div>
              <div>COPYRIGHT © {cta.year} NEOSTUDIO</div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
