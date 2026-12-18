import { getSiteContent } from "@/lib/server/siteContent";
import { getFeaturedProjects, listPublishedProjects } from "@/lib/server/projects";
import { enrichProjects } from "@/lib/server/editorialProjects";
import { getPublicTeamProfiles } from "@/lib/server/memberProfiles";
import { ProjectOverlayHost } from "@/components/editorial/ProjectOverlayHost";
import { AurenHero } from "@/components/editorial/AurenHero";
import { AurenScrollStatement } from "@/components/editorial/AurenScrollStatement";
import { AurenPhilosophy } from "@/components/editorial/AurenPhilosophy";
import { AurenFounders } from "@/components/editorial/AurenFounders";
import { AurenHighlights } from "@/components/editorial/AurenHighlights";
import { AurenRecognitionLedger } from "@/components/editorial/AurenRecognitionLedger";
import { AurenClientsPreview } from "@/components/editorial/AurenClientsPreview";
import { AurenTestimonials } from "@/components/editorial/AurenTestimonials";

export const dynamic = "force-dynamic";

const PHILOSOPHY_FALLBACK =
  "Every project is shaped through proportion, typography, motion, and structural clarity. We keep our roster small so the people who scope the brief are the people who design and engineer the finished work.";

export default async function HomePage() {
  const [heroContent, introContent, manifestoContent, testimonials, featuredRaw, allRaw, teamProfiles] =
    await Promise.all([
      getSiteContent("home.hero"),
      getSiteContent("home.intro"),
      getSiteContent("about.manifesto"),
      getSiteContent("home.testimonials"),
      getFeaturedProjects(8),
      listPublishedProjects(),
      getPublicTeamProfiles(),
    ]);

  const all = await enrichProjects(allRaw);

  const featuredSlugs = new Set(featuredRaw.map((p) => p.slug));
  const featured = all.filter((p) => featuredSlugs.has(p.slug));
  const ribbonProjects = featured.length >= 5 ? featured.slice(0, 5) : all.slice(0, 5);

  // Real discipline aggregates derived strictly from published projects.
  const categoryCounts = new Map<string, number>();
  for (const project of all) {
    const key = project.category?.trim();
    if (key) {
      categoryCounts.set(key, (categoryCounts.get(key) ?? 0) + 1);
    }
    for (const tag of project.tags) {
      const tagKey = tag.trim();
      if (tagKey && tagKey.toLowerCase() !== key?.toLowerCase()) {
        categoryCounts.set(tagKey, (categoryCounts.get(tagKey) ?? 0) + 1);
      }
    }
  }
  const disciplines = [...categoryCounts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  const years = all
    .map((p) => p.year)
    .filter((y): y is string => Boolean(y));
  const earliestYear =
    years.length > 0
      ? years.reduce((a, b) => (Number(a) <= Number(b) ? a : b))
      : "2026";

  const philosophyCopy =
    heroContent.editorialSubcopy?.trim() ||
    manifestoContent.body?.trim() ||
    PHILOSOPHY_FALLBACK;

  return (
    <ProjectOverlayHost projects={all}>
      {/* 1. Giant display headline + edge-to-edge 5-photo skyline ribbon */}
      <AurenHero title="Neo Studio" projects={ribbonProjects} />

      {/* 2. Scroll-scrubbed word-by-word editorial mission statement */}
      <AurenScrollStatement
        statement={introContent.paragraph}
        leftMarker={`EST. ${earliestYear}`}
        rightMarker={`${String(all.length).padStart(2, "0")} WORKS`}
      />

      {/* 3. Warm stone asymmetric Philosophy split with dual-speed parallax */}
      <AurenPhilosophy
        copy={philosophyCopy}
        primaryProject={all[0]}
        secondaryProject={all[1] ?? all[0]}
      />

      {/* 4. Sticky-label collective roster */}
      <AurenFounders members={teamProfiles} />

      {/* 5. 4-slot hairline-divided interactive Studio Highlights accordion */}
      <AurenHighlights projects={ribbonProjects.slice(0, 3)} />

      {/* 6. Warm stone Disciplines & Archive Index tables */}
      <AurenRecognitionLedger disciplines={disciplines} projects={all} />

      {/* 7. Selected Clients interactive list + live preview plate */}
      <AurenClientsPreview projects={all} />

      {/* 8. Two-tone heading + crisp white testimonial slider card */}
      <AurenTestimonials items={testimonials.items} projects={all} />
    </ProjectOverlayHost>
  );
}
