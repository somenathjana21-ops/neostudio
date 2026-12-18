import Link from "next/link";
import type { PublicMemberProfile } from "@/lib/server/memberProfiles";
import { EditorialPortrait } from "./EditorialPortrait";

interface TeamTeaserProps {
  members: PublicMemberProfile[];
}

/**
 * Team teaser row: 4:5 portraits with unified muted grading, monogram
 * fallback tile when no avatar exists. No invented linked-projects.
 */
export function TeamTeaser({ members }: TeamTeaserProps) {
  if (members.length === 0) return null;

  const shown = members.slice(0, 6);

  return (
    <section className="bg-ed-paper text-ed-ink" aria-label="The collective">
      <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-8 sm:py-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted">
              The collective
            </p>
            <h2 className="mt-3 font-ed-serif text-[clamp(2rem,4.2vw,3.75rem)] leading-[1.02]">
              Senior hands, small roster.
            </h2>
          </div>
          <Link
            href="/team"
            className="inline-flex min-h-[44px] items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted underline decoration-ed-hairline-light underline-offset-8 hover:text-ed-ink hover:decoration-ed-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-cobalt"
          >
            Full roster ({members.length}) →
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {shown.map((member) => (
            <Link
              key={member.member_id}
              href="/team"
              className="group block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-cobalt"
            >
              <EditorialPortrait
                src={member.avatar_url}
                name={member.display_name}
                className="aspect-[4/5] rounded-md"
                imageClassName="grayscale transition-[filter] duration-300 group-hover:grayscale-0"
              />
              <span className="mt-2.5 block truncate text-sm font-medium">
                {member.display_name}
              </span>
              {member.headline && (
                <span className="mt-0.5 block truncate font-mono text-[10px] uppercase tracking-[0.14em] text-ed-ink-muted">
                  {member.headline}
                </span>
              )}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}