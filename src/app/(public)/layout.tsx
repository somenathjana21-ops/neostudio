import { Header } from "@/components/public/Header";
import { Footer } from "@/components/public/Footer";
import { CursorBlob } from "@/components/ui/CursorBlob";
import { PageTransition } from "@/components/ui/PageTransition";
import { getSiteContent } from "@/lib/server/siteContent";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headerContent = await getSiteContent("site.header");

  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink selection:bg-acid selection:text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:border-3 focus:border-ink focus:bg-acid focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-bold focus:uppercase focus:text-ink focus:shadow-[4px_4px_0_0_var(--color-ink)]"
      >
        SKIP TO MAIN CONTENT ↓
      </a>
      <CursorBlob />
      <Header badgeText={headerContent.badgeText} />
      <PageTransition>
        <main id="main-content" className="flex-1">
          {children}
        </main>
      </PageTransition>
      <Footer />
    </div>
  );
}
