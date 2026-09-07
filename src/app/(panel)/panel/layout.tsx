import { type ReactNode } from "react";
import type { Metadata } from "next";
import { requireMember } from "@/lib/server/auth";
import { PanelNav } from "@/components/panel/PanelNav";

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
    <div className="min-h-screen md:h-screen md:overflow-hidden bg-[var(--paper)] text-[var(--ink)] flex flex-col md:flex-row">
      <PanelNav member={member} />
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto md:h-full">
        {children}
      </div>
    </div>
  );
}
