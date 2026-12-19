import type { Metadata } from "next";
import { getSiteContent } from "@/lib/server/siteContent";
import { getCachedPublishedEditorialProjects } from "@/lib/server/editorialProjects";
import { getCachedPublicTeamProfiles } from "@/lib/server/memberProfiles";
import {
  getSiteUrl,
  SITE_DEFAULT_DESCRIPTION,
  SITE_DEFAULT_TITLE,
  SITE_NAME,
} from "@/lib/shared/site";
import { ProjectOverlayHost } from "@/components/editorial/ProjectOverlayHost";
import { AurenHero } from "@/components/editorial/AurenHero";
import { AurenScrollStatement } from "@/components/editorial/AurenScrollStatement";
import { AurenPhilosophy } from "@/components/editorial/AurenPhilosophy";
import { AurenFounders } from "@/components/editorial/AurenFounders";
import { AurenHighlights } from "@/components/editorial/AurenHighlights";
import { AurenServices } from "@/components/editorial/AurenServices";
import { AurenRecognitionLedger } from "@/components/editorial/AurenRecognitionLedger";
import { AurenClientsPreview } from "@/components/editorial/AurenClientsPreview";
import { AurenTestimonials } from "@/components/editorial/AurenTestimonials";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: SITE_DEFAULT_TITLE,
  description: SITE_DEFAULT_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
};

const PHILOSOPHY_FALLBACK =
  "Every project is shaped through proportion, typography, motion, and structural clarity. We keep our roster small so the people who scope the brief are the people who design and engineer the finished work.";

export default async function HomePage() {
  const [heroContent, introContent, manifestoContent, testimonials, contactBlurb, all, teamProfiles] =
    await Promise.all([
      getSiteContent("home.hero"),
      getSiteContent("home.intro"),
      getSiteContent("about.manifesto"),
      getSiteContent("home.testimonials"),
      getSiteContent("contact.blurb"),
      getCachedPublishedEditorialProjects(),
      getCachedPublicTeamProfiles(),
    ]);

  const featured = all.filter((p) => p.isFeatured).slice(0, 8);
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

  const siteUrl = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: SITE_NAME,
    url: siteUrl,
    description: SITE_DEFAULT_DESCRIPTION,
    email: contactBlurb.email.trim() || undefined,
    areaServed: "Worldwide",
    serviceType: [
      "Web Design and Development",
      "Brand Identity and Packaging",
      "Short-Form Video and Motion Design",
      "Custom Illustration and Campaign Visuals",
    ],
  };

  return (
    <ProjectOverlayHost projects={all}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* 1. 8-second positioning + giant display headline + 5-photo skyline ribbon */}
      <AurenHero
        title="neo studio"
        eyebrow="Independent design & engineering collective"
        positioning="Websites, brand identity, packaging, and launch visuals for ambitious startups and consumer brands."
        projects={ribbonProjects}
      />

      {/* 2. Scroll-scrubbed word-by-word editorial mission statement */}
      <AurenScrollStatement
        statement={introContent.paragraph}
        leftMarker={`EST. ${earliestYear}`}
        rightMarker={`${String(all.length).padStart(2, "0")} WORKS`}
      />

      {/* 3. 4-slot hairline-divided interactive Studio Highlights accordion */}
      <AurenHighlights projects={ribbonProjects.slice(0, 3)} />

      {/* 4. Scannable Services / What We Do ledger linked to real proof */}
      <AurenServices projects={all} />

      {/* 5. Warm stone asymmetric Philosophy split with dual-speed parallax */}
      <AurenPhilosophy
        copy={philosophyCopy}
        primaryProject={all[0]}
        secondaryProject={all[1] ?? all[0]}
      />

      {/* 6. Sticky-label collective roster */}
      <AurenFounders members={teamProfiles} />

      {/* 7. Warm stone Disciplines & Archive Index tables */}
      <AurenRecognitionLedger disciplines={disciplines} projects={all} />

      {/* 8. Selected Clients interactive list + live preview plate */}
      <AurenClientsPreview projects={all} />

      {/* 9. Two-tone heading + crisp white testimonial slider card */}
      <AurenTestimonials items={testimonials.items} projects={all} />
    </ProjectOverlayHost>
  );
}
