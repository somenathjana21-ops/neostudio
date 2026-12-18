import { formatIndex } from "@/lib/editorial/format";

interface CapabilitiesBandProps {
  /** Disciplines derived from real project categories + tags. */
  disciplines: string[];
  publishedCount: number;
  teamCount: number;
  sinceYear: string | null;
  /** Availability label from `site.header` (real site content). */
  statusLabel: string;
}

/**
 * Capabilities band: a discipline strip above an obsidian KPI ledger. Every
 * number is derived from real data — nothing invented. The acid availability
 * dot appears only here, on a dark surface (acid is banned on paper).
 */
export function CapabilitiesBand({
  disciplines,
  publishedCount,
  teamCount,
  sinceYear,
  statusLabel,
}: CapabilitiesBandProps) {
  const stats = [
    { label: "Published work", value: formatIndex(publishedCount) },
    { label: "Disciplines", value: formatIndex(disciplines.length) },
    { label: "Team", value: formatIndex(teamCount) },
    { label: "Active since", value: sinceYear ?? "—" },
  ];

  return (
    <section aria-label="Capabilities and studio figures">
      {disciplines.length > 0 && (
        <div className="border-y border-ed-hairline-light bg-ed-stone">
          <ul className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-5 gap-y-2 px-4 py-5 sm:px-8">
            {disciplines.map((discipline, i) => (
              <li
                key={discipline}
                className="flex items-center gap-x-5 font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted"
              >
                {i > 0 && (
                  <span aria-hidden="true" className="text-ed-ink-muted/60">
                    ·
                  </span>
                )}
                {discipline}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="ed-focus-dark bg-ed-obsidian text-ed-paper">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-x-6 gap-y-10 px-4 py-14 sm:px-8 md:grid-cols-3 lg:grid-cols-5">
          {stats.map((stat) => (
            <div key={stat.label}>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-paper-muted">
                {stat.label}
              </p>
              <p className="mt-2 font-ed-serif text-4xl tabular-nums leading-none sm:text-5xl">
                {stat.value}
              </p>
            </div>
          ))}
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-paper-muted">
              Status
            </p>
            <p className="mt-2 flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.14em] text-ed-paper sm:text-[13px]">
              <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-ed-acid" />
              {statusLabel}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}