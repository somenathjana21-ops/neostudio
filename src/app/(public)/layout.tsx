import { Instrument_Serif } from "next/font/google";
import { EditorialHeader } from "@/components/editorial/EditorialHeader";
import { EditorialFooter } from "@/components/editorial/EditorialFooter";
import { getSiteContent } from "@/lib/server/siteContent";

// Editorial serif — loaded for public routes only. Archivo Black stays in the
// root layout until public migration completes (Phase 6), because not-yet-
// migrated public sections and /login, /styleguide, error pages still use it.
const instrumentSerif = Instrument_Serif({
  weight: ["400"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-ed-serif",
  display: "swap",
});

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headerContent = await getSiteContent("site.header");

  return (
    <div
      data-editorial
      className={`${instrumentSerif.variable} min-h-screen flex flex-col bg-ed-paper text-ed-ink font-body selection:bg-ed-cobalt selection:text-ed-paper`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 rounded-full bg-ed-obsidian px-4 py-2 font-mono text-xs uppercase tracking-widest text-ed-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
      >
        Skip to main content ↓
      </a>
      <EditorialHeader badgeText={headerContent.badgeText} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <EditorialFooter />
    </div>
  );
}
