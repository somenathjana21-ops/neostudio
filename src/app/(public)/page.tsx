import { getSiteContent } from "@/lib/server/siteContent";
import { getFeaturedProjects, listPublishedProjects } from "@/lib/server/projects";
import { enrichProjects } from "@/lib/server/editorialProjects";
import { getPublicTeamProfiles } from "@/lib/server/memberProfiles";
import { formatYearRange } from "@/lib/editorial/format";
import { ProjectOverlayHost } from "@/components/editorial/ProjectOverlayHost";
import { HeroArcStream } from "@/components/editorial/HeroArcStream";
import { PerspectiveDeck } from "@/components/editorial/PerspectiveDeck";
import { CapabilitiesBand } from "@/components/editorial/CapabilitiesBand";
import { HomeSpatialGallery } from "@/components/editorial/HomeSpatialGallery";
import { SelectedWorkCobalt } from "@/components/editorial/SelectedWorkCobalt";
import { QuoteLedger } from "@/components/editorial/QuoteLedger";
import { TeamTeaser } from "@/components/editorial/TeamTeaser";

export const dynamic = "force-dynamic";

// Code fallbacks until the optional `home.hero` editorial fields are exposed
// in the panel hero form (deferred to the panel overhaul — plan §3.13).
const HERO_HEADLINE_FALLBACK =
  "We build digital flagships that *refuse to be wallpaper*.";
const HERO_SUBCOPY_FALLBACK =
  "NEOSTUDIO is an independent collective of designers and engineers. Small roster, senior hands, no handoffs.";

export default async function HomePage() {
  const [heroContent, introContent, testimonials, badgeContent, featuredRaw, allRaw, teamProfiles] =
    await Promise.all([
      getSiteContent("home.hero"),
      getSiteContent("home.intro"),
      getSiteContent("home.testimonials"),
      getSiteContent("site.header"),
      getFeaturedProjects(8),
      listPublishedProjects(),
      getPublicTeamProfiles(),
    ]);

  const all = await enrichProjects(allRaw);

  // Featured subset keeps archive indices (deck + hero order).
  const featuredSlugs = new Set(featuredRaw.map((p) => p.slug));
  const featured = all.filter((p) => featuredSlugs.has(p.slug));

  // Real-data aggregates for the deck pills and the capabilities ledger.
  const categoryCounts = new Map<string, number>();
  const disciplineSet = new Set<string>();
  for (const project of all) {
    if (project.category) {
      categoryCounts.set(project.category, (categoryCounts.get(project.category) ?? 0) + 1);
      disciplineSet.add(project.category);
    }
    for (const tag of project.tags) disciplineSet.add(tag);
  }
  const categories = [...categoryCounts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  const disciplines = [...disciplineSet].slice(0, 10);

  const years = all.map((p) => p.year).filter((y): y is string => y !== null);
  const sinceYear =
    years.length > 0
      ? years.reduce((a, b) => (Number(a) <= Number(b) ? a : b))
      : null;

  return (
    <ProjectOverlayHost projects={all}>
      <HeroArcStream
        headline={heroContent.editorialHeadline ?? HERO_HEADLINE_FALLBACK}
        subcopy={heroContent.editorialSubcopy ?? HERO_SUBCOPY_FALLBACK}
        metaLabel={heroContent.metaLabel}
        projects={featured}
      />

      <PerspectiveDeck
        statement={introContent.paragraph}
        projects={featured}
        categories={categories}
      />

      <CapabilitiesBand
        disciplines={disciplines}
        publishedCount={all.length}
        teamCount={teamProfiles.length}
        sinceYear={sinceYear}
        statusLabel={badgeContent.badgeText}
      />

      <HomeSpatialGallery projects={all} />

      <SelectedWorkCobalt
        projects={all.slice(0, 8)}
        yearRangeLabel={formatYearRange(all.map((p) => p.year))}
        totalCount={all.length}
      />

      <QuoteLedger items={testimonials.items} />

      <TeamTeaser members={teamProfiles} />
    </ProjectOverlayHost>
  );
}
