import { type ReactNode } from "react";
import type { Metadata } from "next";
import { requireMember } from "@/lib/server/auth";
import { PanelNav } from "@/components/panel/PanelNav";
import { archivoBlack } from "@/lib/shared/fonts";

export const metadata: Metadata = {
  title: "Team Panel — NEOSTUDIO",
  description: "Private collective workspace.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const member = await requireMember();

  return (
    <div
      className={`${archivoBlack.variable} min-h-screen md:h-screen md:overflow-hidden bg-[var(--paper)] text-[var(--ink)] flex flex-col md:flex-row`}
    >
      <a
        href="#panel-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:border-3 focus:border-ink focus:bg-acid focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-bold focus:uppercase focus:text-ink focus:shadow-[4px_4px_0_0_var(--color-ink)]"
      >
        SKIP TO PANEL CONTENT ↓
      </a>
      <PanelNav member={member} />
      <main id="panel-main-content" className="flex-1 flex flex-col min-w-0 overflow-y-auto md:h-full">
        {children}
      </main>
    </div>
  );
}
