import Link from "next/link";
import type { PublicMemberProfile } from "@/lib/server/memberProfiles";
import { formatMemberHeadline, safeExternalHref } from "@/lib/editorial/format";
import { EditorialPortrait } from "./EditorialPortrait";

interface AurenFoundersProps {
  members: PublicMemberProfile[];
  /** Show the "View full roster ↗" link below the sticky label (hidden on /team). */
  showRosterLink?: boolean;
}

function splitNameLines(name: string): [string, string | null] {
  const parts = name.trim().split(/\s+/);
  if (parts.length <= 1) return [name, null];
  return [parts[0], parts.slice(1).join(" ")];
}

/**
 * Auren "Meet the Founders" section: sticky left micro-label anchored beside
 * vertically stacked numbered profile blocks — tall sharp 4:5 portrait next to
 * giant 2-line stacked name, uppercase role subtitle, and bottom-aligned bio.
 */
export function AurenFounders({ members, showRosterLink = true }: AurenFoundersProps) {
  if (members.length === 0) return null;

  return (
    <section
      aria-label="Meet the collective"
      className="bg-ed-paper py-20 text-ed-ink sm:py-28 lg:py-36"
    >
      <div className="mx-auto grid max-w-[1600px] gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Sticky left micro-label */}
        <div className="lg:col-span-3">
          <div className="lg:sticky lg:top-24">
            <p className="auren-eyebrow text-ed-ink-muted">
              Meet the collective
            </p>
            {showRosterLink && (
              <Link
                href="/team"
                className="mt-4 inline-flex min-h-[44px] items-center text-[12px] font-medium text-ed-ink underline decoration-ed-hairline-light underline-offset-4 transition-colors hover:decoration-ed-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink"
              >
                View full roster ↗
              </Link>
            )}
          </div>
        </div>

        {/* Stacked vertical founder entries */}
        <div className="flex flex-col gap-24 sm:gap-32 lg:col-span-9">
          {members.map((member, index) => {
            const [firstLine, secondLine] = splitNameLines(member.display_name);
            const idx = String(index + 1).padStart(2, "0");
            const headline = formatMemberHeadline(member.headline);
            const socialEntries = Object.entries(member.socials ?? {})
              .map(([label, raw]) => ({
                label,
                href: safeExternalHref(raw),
              }))
              .filter(
                (entry): entry is { label: string; href: string } =>
                  entry.href !== null,
              );

            return (
              <article
                key={member.member_id}
                className="grid items-stretch gap-6 sm:grid-cols-12 sm:gap-8"
              >
                {/* Sharp 4:5 portrait */}
                <div className="sm:col-span-5 lg:col-span-5">
                  <div className="overflow-hidden bg-ed-stone">
                    <EditorialPortrait
                      src={member.avatar_url}
                      name={member.display_name}
                      className="aspect-[4/5] w-full"
                      imageClassName="grayscale-[15%] transition-all duration-700 hover:grayscale-0 hover:scale-[1.02]"
                    />
                  </div>
                </div>

                {/* Right typography block: index, giant stacked name, role, bottom-aligned bio */}
                <div className="flex flex-col justify-between py-1 sm:col-span-7 lg:col-span-7">
                  <div>
                    <span className="font-mono text-[11px] tabular-nums tracking-[0.1em] text-ed-ink-muted">
                      {idx}
                    </span>
                    <h2 className="mt-3 font-ed-sans text-[clamp(2.85rem,5.8vw,4.9rem)] font-medium leading-[0.92] tracking-[-0.042em] text-ed-ink">
                      <span className="block">{firstLine}</span>
                      {secondLine && <span className="block">{secondLine}</span>}
                    </h2>
                    {headline && (
                      <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.09em] text-ed-ink-muted">
                        {headline}
                      </p>
                    )}
                  </div>

                  <div className="mt-10 sm:mt-16">
                    {member.bio && (
                      <p className="max-w-[38ch] text-[14px] leading-[1.5] text-ed-ink-muted">
                        {member.bio}
                      </p>
                    )}
                    {member.skills.length > 0 && (
                      <p className="mt-4 text-[11px] font-medium tracking-[0.02em] text-ed-ink-muted">
                        {member.skills.slice(0, 6).join(" · ")}
                      </p>
                    )}
                    {socialEntries.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
                        {socialEntries.map((social) => (
                          <a
                            key={social.label}
                            href={social.href}
                            target={social.href.startsWith("mailto:") ? undefined : "_blank"}
                            rel={social.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                            className="inline-flex min-h-[44px] items-center text-[12px] font-medium capitalize text-ed-ink underline decoration-ed-hairline-light underline-offset-4 hover:decoration-ed-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink"
                          >
                            {social.label} ↗
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
