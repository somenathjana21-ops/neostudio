import Link from "next/link";
import { getPublicTeamProfiles } from "@/lib/server/memberProfiles";
import { TeamGrid } from "@/components/editorial/TeamGrid";
import { ProcessLedger } from "@/components/editorial/ProcessLedger";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "The collective — NEOSTUDIO",
  description:
    "Meet the small independent collective of designers and engineers behind NEOSTUDIO.",
};

const PROCESS_ITEMS = [
  {
    id: "brief",
    title: "Review the written brief",
    description:
      "We start with what you have written: the problem, the constraints, and the outcome.",
  },
  {
    id: "specification",
    title: "Clarify the specification",
    description:
      "We turn the brief into concrete scope, decisions, and diagrams before the work expands.",
  },
  {
    id: "delivery",
    title: "Deliver tangible work",
    description:
      "We ship useful deployments quickly, then leave the work clear enough to keep.",
  },
] as const;

export default async function TeamPage() {
  const members = await getPublicTeamProfiles();

  return (
    <div className="bg-ed-paper text-ed-ink">
      <section aria-label="The collective" className="bg-ed-paper">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-4 pt-14 pb-10 sm:px-8 sm:pt-20 sm:pb-12 lg:grid-cols-12 lg:gap-8 lg:pt-24 lg:pb-14">
          <div className="lg:col-span-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted">
              The collective
            </p>
            <h1 className="mt-5 max-w-[12ch] font-ed-serif text-[clamp(3.25rem,8vw,7.5rem)] leading-[0.94]">
              Small roster. <em className="italic">Senior</em> hands.
            </h1>
          </div>
          <div className="self-end lg:col-span-4 lg:pb-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted">
              {members.length} public {members.length === 1 ? "profile" : "profiles"}
            </p>
            <p className="mt-5 max-w-[38ch] text-base leading-relaxed text-ed-ink-muted sm:text-lg">
              Designers and engineers working as one senior team. No account
              layer. No handoffs between the people who scope the work and the
              people who make it.
            </p>
          </div>
        </div>
      </section>

      <section aria-label="Public roster" data-team-roster>
        <TeamGrid members={members} />
      </section>

      <section
        aria-label="Working process"
        className="ed-focus-dark bg-ed-obsidian text-ed-paper"
      >
        <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-8 sm:py-28">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-paper-muted">
                Working process
              </p>
              <h2 className="mt-4 font-ed-serif text-[clamp(2rem,4.2vw,3.75rem)] leading-[1.02]">
                Less ceremony. Better work.
              </h2>
            </div>
            <div className="lg:col-span-8">
              <ProcessLedger items={PROCESS_ITEMS} dark />
            </div>
          </div>
        </div>
      </section>

      <section className="ed-focus-dark bg-ed-cobalt text-ed-paper">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-8 px-4 py-16 sm:px-8 sm:py-20">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-cobalt-muted">
              A good fit starts with a hard brief
            </p>
            <h2 className="mt-4 max-w-[18ch] font-ed-serif text-[clamp(2.25rem,5vw,4.75rem)] leading-[0.98]">
              Put the problem in front of us.
            </h2>
          </div>
          <Link
            href="/contact"
            className="inline-flex min-h-[44px] items-center rounded-full bg-ed-paper px-6 text-sm font-medium text-ed-cobalt transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
          >
            Start a project ↗
          </Link>
        </div>
      </section>
    </div>
  );
}
