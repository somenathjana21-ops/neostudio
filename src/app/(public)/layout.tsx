import { Inter } from "next/font/google";
import { EditorialHeader } from "@/components/editorial/EditorialHeader";
import { EditorialFooter } from "@/components/editorial/EditorialFooter";
import {
  EditorialThemeProvider,
  EDITORIAL_THEME_SCRIPT,
} from "@/components/editorial/EditorialThemeProvider";
import { getSiteContent } from "@/lib/server/siteContent";

// Auren-inspired geometric neo-grotesque — loaded for public routes only.
// Archivo Black remains isolated to brutalist routes (/panel, /login,
// /styleguide, error pages) via src/lib/shared/fonts.ts.
const aurenSans = Inter({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-auren",
  display: "swap",
});

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headerContent = await getSiteContent("site.header");

  return (
    <EditorialThemeProvider>
      <script
        dangerouslySetInnerHTML={{ __html: EDITORIAL_THEME_SCRIPT }}
      />
      <div
        data-editorial
        className={`${aurenSans.variable} min-h-screen flex flex-col bg-ed-paper text-ed-ink font-ed-sans selection:bg-ed-ink selection:text-ed-paper transition-colors duration-200`}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 bg-ed-obsidian px-4 py-2 text-xs font-medium uppercase tracking-widest text-ed-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
        >
          Skip to main content ↓
        </a>
        <EditorialHeader badgeText={headerContent.badgeText} />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <EditorialFooter />
      </div>
    </EditorialThemeProvider>
  );
}
