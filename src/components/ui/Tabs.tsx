"use client";

import { type KeyboardEvent } from "react";
import { type SurfaceKey, SURFACES } from "@/lib/shared/palette";

export interface TabItem {
  id: string;
  label: string;
}

export interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  surface?: SurfaceKey;
  ariaLabel?: string;
}

export function Tabs({
  tabs,
  activeTab,
  onChange,
  surface = "acid",
  ariaLabel = "Navigation tabs",
}: TabsProps) {
  const s = SURFACES[surface] ?? SURFACES.acid;

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight") {
      nextIndex = (index + 1) % tabs.length;
    } else if (e.key === "ArrowLeft") {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      onChange(tabs[nextIndex].id);
      const buttons = document.querySelectorAll<HTMLButtonElement>(`[data-tab-role="tab"]`);
      buttons[nextIndex]?.focus();
    }
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="flex flex-wrap gap-2 border-b-[3px] border-[var(--ink)] pb-2 select-none"
    >
      {tabs.map((tab, idx) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            data-tab-role="tab"
            id={`tab-${tab.id}`}
            aria-selected={isActive}
            aria-controls={`tabpanel-${tab.id}`}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            style={{
              backgroundColor: isActive ? s.bg : "var(--paper)",
              color: isActive ? s.fg : "var(--ink)",
              border: "var(--border)",
              boxShadow: isActive ? "var(--shadow-sm)" : "none",
            }}
            className="px-4 py-2 font-mono text-xs uppercase font-bold tracking-wider cursor-pointer transition-transform hover:-translate-y-0.5 focus-visible:outline-[var(--ring)] focus-visible:outline-offset-[var(--ring-offset)] min-h-[44px]"
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
