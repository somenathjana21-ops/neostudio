import Link from "next/link";
import { getPublicTeamProfiles } from "@/lib/server/memberProfiles";
import { Avatar } from "@/components/ui/Avatar";
import { Barcode } from "@/components/ui/Barcode";
import { TapeStrip } from "@/components/ui/TapeStrip";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "The Collective — NEOSTUDIO",
  description: "Autonomous collective of engineers, designers, and systems architects.",
};

export default async function TeamPage() {
  const members = await getPublicTeamProfiles();

  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Team Header Banner */}
      <section className="border-b-3 border-ink px-4 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-muted block mb-2">
                {"//"} COLLECTIVE ROSTER
              </span>
              <h1 className="font-display text-4xl sm:text-7xl lg:text-8xl font-black uppercase tracking-tight text-ink">
                THE COLLECTIVE
              </h1>
              <p className="mt-2 font-mono text-xs sm:text-sm text-muted uppercase tracking-wider max-w-2xl">
                AUTONOMOUS SYSTEM ARCHITECTS, TYPE DESIGNERS, AND CREATIVE DIRECTORS WORKING ASYNCHRONOUSLY ACROSS TIMEZONES.
              </p>
            </div>

            <div className="hidden sm:block">
              <Barcode height={36} width={160} />
            </div>
          </div>
        </div>
      </section>

      {/* Roster Grid */}
      <section className="px-4 py-12 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-[1440px]">
          {members.length === 0 ? (
            <div className="border-3 border-ink bg-paper-dark p-12 text-center font-mono text-xs text-muted uppercase">
              No public member dossiers currently logged.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {members.map((member, idx) => {
                return (
                  <article
                    key={member.member_id}
                    className="relative border-3 border-ink bg-paper shadow-[8px_8px_0_0_var(--color-ink)] p-6 sm:p-8 flex flex-col justify-between"
                  >
                    {/* Tape Strip motif on every 3rd profile */}
                    {idx % 3 === 0 && (
                      <div className="absolute -top-3 -right-6 z-10">
                        <TapeStrip rotation={15} width={100} />
                      </div>
                    )}

                    <div>
                      {/* Top Header with Avatar and ID */}
                      <div className="flex items-start justify-between border-b-2 border-ink pb-6 mb-6">
                        <div className="border-3 border-ink bg-paper p-1 shadow-[3px_3px_0_0_var(--color-ink)]">
                          <Avatar
                            src={member.avatar_url ?? undefined}
                            alt={member.display_name}
                            name={member.display_name}
                            size="lg"
                          />
                        </div>
                        <div className="text-right font-mono text-xs">
                          <span className="border border-ink bg-acid px-2 py-0.5 font-bold uppercase text-ink">
                            OPERATOR
                          </span>
                          <span className="block text-muted text-[10px] mt-1">
                            ID: #{String(idx + 1).padStart(2, "0")}
                          </span>
                        </div>
                      </div>

                      {/* Display Name and Headline */}
                      <h2 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-ink">
                        {member.display_name}
                      </h2>

                      {member.headline && (
                        <p className="font-mono text-xs font-bold uppercase tracking-wider text-electric mt-1">
                          {member.headline}
                        </p>
                      )}

                      {/* Bio */}
                      {member.bio && (
                        <p className="mt-4 font-body text-sm text-ink/80 leading-relaxed">
                          {member.bio}
                        </p>
                      )}

                      {/* Skills Tags */}
                      {member.skills && member.skills.length > 0 && (
                        <div className="mt-6">
                          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted block mb-2">
                            CAPABILITIES:
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {member.skills.map((skill) => (
                              <span
                                key={skill}
                                className="border border-ink bg-paper-dark px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-ink"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Socials / Links Bar */}
                    <div className="mt-8 border-t-2 border-ink pt-4 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                      <span className="text-muted text-[10px] uppercase">
                        CHANNELS:
                      </span>
                      <div className="flex items-center gap-3">
                        {member.socials &&
                          Object.entries(member.socials).map(([platform, handle]) => {
                            if (!handle || typeof handle !== "string") return null;
                            const trimmed = handle.trim();
                            const isHttpUrl = /^https?:\/\//i.test(trimmed);
                            const sanitizedHandle = trimmed.replace(/[^a-zA-Z0-9_.-]/g, "");

                            let url = "";
                            if (isHttpUrl) {
                              url = trimmed;
                            } else if (platform === "github") {
                              url = `https://github.com/${sanitizedHandle}`;
                            } else if (platform === "twitter") {
                              url = `https://x.com/${sanitizedHandle}`;
                            } else if (platform === "telegram") {
                              url = `https://t.me/${sanitizedHandle}`;
                            } else if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
                              url = `mailto:${trimmed}`;
                            }

                            if (!url || !/^(https?:\/\/|mailto:)/i.test(url)) return null;

                            return (
                              <a
                                key={platform}
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-bold text-ink hover:text-electric uppercase hover:underline"
                              >
                                {platform} ↗
                              </a>
                            );
                          })}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Collective Ethos Callout */}
      <section className="border-t-3 border-ink bg-ink text-paper px-4 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-[1440px] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-acid block mb-2">
              {"//"} JOINING THE COLLECTIVE
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-black uppercase tracking-tight text-paper">
              WANT TO OPERATE WITH NEOSTUDIO?
            </h2>
            <p className="mt-4 font-mono text-xs sm:text-sm text-paper/70 uppercase leading-relaxed max-w-xl">
              WE ASSEMBLE PURPOSE-BUILT SQUADS FOR EACH CLIENT ENGAGEMENT. REACH OUT TO DISCUSS OPEN SQUAD COMMISSIONS.
            </p>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <Link
              href="/contact"
              className="inline-block border-2 border-paper bg-acid px-6 py-3 font-mono text-xs font-bold uppercase text-ink shadow-[4px_4px_0_0_var(--color-paper)] hover:bg-paper transition-all"
            >
              SEND INQUIRY →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
