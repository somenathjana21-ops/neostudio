import Link from "next/link";
import type { EditorialProjectView } from "@/lib/server/editorialProjects";
import { ProjectLinkCard } from "./ProjectLinkCard";

interface AurenServicesProps {
  projects: EditorialProjectView[];
}

interface ServicePillar {
  index: string;
  key: string;
  title: string;
  description: string;
  deliverables: string;
  matchTokens: string[];
}

const SERVICE_PILLARS: ServicePillar[] = [
  {
    index: "01",
    key: "websites",
    title: "Websites & Digital Platforms",
    description:
      "Responsive marketing sites, B2B platforms, and e-commerce builds engineered for speed, search visibility, and clear conversion.",
    deliverables: "UX/UI · Responsive Design · Next.js Build · Technical SEO",
    matchTokens: ["web", "firesense", "e-commerce", "nextjs"],
  },
  {
    index: "02",
    key: "branding",
    title: "Brand Identity & Packaging",
    description:
      "Distinctive visual systems and shelf-ready packaging that help physical products and new brands stand apart online and in retail.",
    deliverables: "Brand Identity · Packaging · Label Systems · Print Assets",
    matchTokens: ["joossi", "packaging", "identity", "brand"],
  },
  {
    index: "03",
    key: "motion",
    title: "Short-Form Video & Motion",
    description:
      "Scroll-stopping UGC edits, reels, and launch motion assets shaped around clean pacing, hooks, and platform-native storytelling.",
    deliverables: "UGC Editing · Reels · Motion Graphics · Social Ad Cuts",
    matchTokens: ["luxe", "ugc", "video", "motion", "reels"],
  },
  {
    index: "04",
    key: "illustration",
    title: "Illustration & Campaign Visuals",
    description:
      "Original brand illustration and campaign art direction that replace generic stock imagery with assets people recognize immediately.",
    deliverables: "Custom Illustration · Art Direction · Posters · Launch Rollouts",
    matchTokens: ["illustration", "keera", "editorial", "poster"],
  },
];

function findMatchingProject(
  pillar: ServicePillar,
  projects: EditorialProjectView[],
): EditorialProjectView | null {
  for (const token of pillar.matchTokens) {
    const match = projects.find((p) => {
      const haystack = [
        p.title,
        p.slug,
        p.category ?? "",
        ...p.tags,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(token);
    });
    if (match) return match;
  }
  return null;
}

/**
 * Scannable services ledger (#services) aligned strictly to NEOSTUDIO's real
 * shipped capabilities, linking each pillar to matching proof and /contact.
 */
export function AurenServices({ projects }: AurenServicesProps) {
  return (
    <section
      id="services"
      aria-label="Services"
      className="scroll-mt-20 bg-ed-paper py-20 text-ed-ink sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="auren-eyebrow text-ed-ink-muted">What we do</p>
            <h2 className="auren-heading mt-4 max-w-[16ch] text-[clamp(2.25rem,4.4vw,3.85rem)] text-ed-ink">
              Four disciplines,
              <br />
              one small team.
            </h2>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <p className="max-w-[38ch] text-[15px] leading-[1.52] text-ed-ink-muted">
              Available for fixed-scope sprints or ongoing creative
              partnerships. Every brief is scoped directly with the people
              building the work.
            </p>
          </div>
        </div>

        <ol className="mt-14 divide-y divide-ed-hairline-light border-y border-ed-hairline-light">
          {SERVICE_PILLARS.map((pillar) => {
            const matched = findMatchingProject(pillar, projects);

            return (
              <li
                key={pillar.key}
                className="grid gap-6 py-8 sm:py-10 lg:grid-cols-12 lg:items-start lg:gap-8"
              >
                <div className="flex items-baseline gap-4 lg:col-span-4">
                  <span className="font-mono text-[11px] tabular-nums tracking-[0.1em] text-ed-ink-muted">
                    {pillar.index}
                  </span>
                  <h3 className="font-ed-sans text-[clamp(1.35rem,2.2vw,1.9rem)] font-medium leading-[1.14] tracking-[-0.028em] text-ed-ink">
                    {pillar.title}
                  </h3>
                </div>

                <div className="lg:col-span-5">
                  <p className="max-w-[48ch] text-[15px] leading-[1.55] text-ed-ink-muted">
                    {pillar.description}
                  </p>
                  <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.1em] text-ed-ink-muted">
                    {pillar.deliverables}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 lg:col-span-3 lg:justify-end">
                  {matched && (
                    <ProjectLinkCard
                      project={matched}
                      className="inline-flex min-h-[44px] items-center text-[13px] font-medium text-ed-ink-muted underline decoration-ed-hairline-light underline-offset-4 transition-colors hover:text-ed-ink hover:decoration-ed-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink"
                    >
                      See example
                    </ProjectLinkCard>
                  )}
                  <Link
                    href={`/contact?service=${encodeURIComponent(pillar.key)}`}
                    className="inline-flex min-h-[44px] items-center rounded-full border border-ed-hairline-light px-4 text-[12px] font-medium text-ed-ink transition-colors hover:bg-ed-obsidian hover:text-ed-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink"
                  >
                    Inquire ↗
                  </Link>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
