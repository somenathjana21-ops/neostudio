"use client";

import Link from "next/link";
import { Moon, Sun } from "lucide-react";
import { useWorkExperience } from "./WorkExperience";

interface WorkModeHeaderProps {
  corridorHref: string;
  indexHref: string;
  gridHref: string;
  ledgerHref: string;
  layout: "grid" | "ledger";
}

export function WorkModeHeader({
  corridorHref,
  indexHref,
  gridHref,
  ledgerHref,
  layout,
}: WorkModeHeaderProps) {
  const { polarity, view, canUseCorridor, togglePolarity } = useWorkExperience();
  const dark = polarity === "dark";
  const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--work-focus)]";

  const modeBase =
    "inline-flex min-h-[44px] items-center rounded-full px-4 font-mono text-xs uppercase tracking-[0.14em]";
  const activeMode =
    "bg-[var(--work-chip-bg)] font-bold text-[var(--work-chip-fg)]";
  const idleMode = "text-[var(--work-muted)] hover:text-[var(--work-fg)]";

  return (
    <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
      <nav
        aria-label="Work view"
        className="inline-flex rounded-full border border-[var(--work-frame)] p-1"
      >
        {canUseCorridor && (
          <Link
            href={corridorHref}
            aria-current={view === "corridor" ? "page" : undefined}
            className={`ed-work-corridor-mode ${modeBase} ${view === "corridor" ? activeMode : idleMode} ${ring}`}
          >
            Corridor
          </Link>
        )}
        <Link
          href={indexHref}
          aria-current={view === "index" ? "page" : undefined}
          className={`${modeBase} ${view === "index" ? activeMode : idleMode} ${ring}`}
        >
          Index
        </Link>
      </nav>

      {view === "index" && (
        <nav
          aria-label="Index layout"
          className="inline-flex rounded-full border border-[var(--work-frame)] p-1"
        >
          {(["grid", "ledger"] as const).map((option) => (
            <Link
              key={option}
              href={option === "grid" ? gridHref : ledgerHref}
              aria-current={layout === option ? "page" : undefined}
              className={`${modeBase} ${layout === option ? activeMode : idleMode} ${ring}`}
            >
              {option}
            </Link>
          ))}
        </nav>
      )}

      {view === "corridor" && (
        <button
          type="button"
          onClick={togglePolarity}
          aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          className={`ed-work-polarity-toggle inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[var(--work-frame)] bg-[var(--work-surface)] text-[var(--work-focus)] shadow-ed-ambient hover:bg-[var(--work-surface)] ${ring}`}
        >
          {dark ? <Sun aria-hidden="true" size={18} /> : <Moon aria-hidden="true" size={18} />}
        </button>
      )}
    </div>
  );
}
