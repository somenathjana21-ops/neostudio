import Link from "next/link";
import { getCachedPublicTeamProfiles } from "@/lib/server/memberProfiles";
import { AurenFounders } from "@/components/editorial/AurenFounders";
import { ProcessLedger } from "@/components/editorial/ProcessLedger";

export const revalidate = 3600;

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
      "We turn the brief into concrete scope, decisions, and structure before the work expands.",
  },
  {
    id: "delivery",
    title: "Deliver tangible work",
    description:
      "We ship useful deployments quickly, then leave the system clear enough to keep.",
  },
] as const;

export default async function TeamPage() {
  const members = await getCachedPublicTeamProfiles();

  return (
    <div className="bg-ed-paper text-ed-ink">
      <section aria-label="The collective" className="bg-ed-paper">
        <div className="mx-auto max-w-[1600px] px-4 pt-14 pb-10 sm:px-6 sm:pt-20 sm:pb-14 lg:px-8 lg:pt-24">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-8">
            <div className="lg:col-span-8">
              <p className="auren-eyebrow text-ed-ink-muted">The collective</p>
              <h1 className="auren-display-tight mt-5 text-[clamp(3.2rem,9vw,8.25rem)] text-ed-ink">
                Small roster.
                <br />
                <span className="text-ed-ink-display-muted">Senior hands.</span>
              </h1>
            </div>
            <div className="lg:col-span-4 lg:pb-2">
              <p className="auren-eyebrow text-ed-ink-muted">
                {String(members.length).padStart(2, "0")} public{" "}
                {members.length === 1 ? "profile" : "profiles"}
              </p>
              <p className="mt-4 max-w-[38ch] text-[15px] leading-[1.5] text-ed-ink-muted">
                Designers and engineers working as one senior team. No account
                layer. No handoffs between the people who scope the work and the
                people who make it.
              </p>
            </div>
          </div>
          <div className="mt-12 border-t border-ed-hairline-light" />
        </div>
      </section>

      <div data-team-roster>
        <AurenFounders members={members} showRosterLink={false} />
      </div>

      <section
        aria-label="Working process"
        className="bg-ed-stone text-ed-ink"
      >
        <div className="mx-auto max-w-[1600px] px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-4">
              <p className="auren-eyebrow text-ed-ink-muted">Working process</p>
              <h2 className="auren-heading mt-4 text-[clamp(2rem,4vw,3.5rem)] text-ed-ink">
                Less ceremony.
                <br />
                Better work.
              </h2>
            </div>
            <div className="lg:col-span-8">
              <ProcessLedger items={PROCESS_ITEMS} />
            </div>
          </div>
        </div>
      </section>

      <section className="ed-focus-dark bg-ed-obsidian text-ed-paper">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-end justify-between gap-8 px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div>
            <p className="auren-eyebrow text-ed-paper-muted">
              A good fit starts with a clear brief
            </p>
            <h2 className="auren-heading mt-4 max-w-[18ch] text-[clamp(2.2rem,5vw,4.5rem)] text-ed-paper">
              Put the problem in front of us.
            </h2>
          </div>
          <Link
            href="/contact"
            className="inline-flex min-h-[44px] items-center rounded-full bg-ed-pure px-6 text-[13px] font-medium text-ed-ink transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
          >
            Start a project ↗
          </Link>
        </div>
      </section>
    </div>
  );
}
