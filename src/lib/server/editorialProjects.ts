import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";

import {
  listPublishedProjectSummaries,
  type ProjectRow,
  type ProjectSummary,
} from "./projects";
import { getMediaForProjects, type MediaRow } from "./projectMedia";

/** Plain, serializable view of a project for editorial public components. */
export interface EditorialProjectView {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  summary: string | null;
  category: string | null;
  tags: string[];
  clientName: string | null;
  year: string | null;
  role: string | null;
  externalUrl: string | null;
  accent: string;
  isFeatured: boolean;
  coverUrl: string | null;
  coverAlt: string;
  coverWidth: number | null;
  coverHeight: number | null;
  /** 1-based position in the full published archive order. */
  index: number;
  total: number;
}

type ProjectLike = ProjectSummary | ProjectRow;

/** Match a project's cover to a media row (for stored dimensions/alt text). */
export function matchCoverMedia(
  project: ProjectLike,
  media: MediaRow[],
): MediaRow | null {
  if (media.length === 0) return null;
  if (project.cover_url) {
    const byUrl = media.find((m) => m.public_url === project.cover_url);
    if (byUrl) return byUrl;
    const byPath = media.find(
      (m) => m.storage_path && project.cover_url?.includes(m.storage_path),
    );
    if (byPath) return byPath;
  }
  return media[0] ?? null;
}

function toView(
  project: ProjectLike,
  media: MediaRow[],
  index: number,
  total: number,
): EditorialProjectView {
  const matched = matchCoverMedia(project, media);
  const coverUrl = project.cover_url || matched?.public_url || null;
  const coverIsMatched =
    matched !== null &&
    (coverUrl === matched.public_url ||
      (matched.storage_path !== null &&
        coverUrl !== null &&
        coverUrl.includes(matched.storage_path)));
  return {
    id: project.id,
    slug: project.slug,
    title: project.title,
    subtitle: project.subtitle,
    summary: project.summary,
    category: project.category,
    tags: project.tags ?? [],
    clientName: project.client_name,
    year: project.year ? String(project.year) : null,
    role: project.role,
    externalUrl: project.external_url,
    accent: project.accent ?? "acid",
    isFeatured: project.is_featured,
    coverUrl,
    coverAlt: coverIsMatched && matched.alt_text ? matched.alt_text : project.title,
    coverWidth: coverIsMatched ? matched.width : null,
    coverHeight: coverIsMatched ? matched.height : null,
    index,
    total,
  };
}

/**
 * Enrich projects (already in archive order) with cover media dimensions.
 * Index/total reflect positions in the provided full archive list.
 */
export async function enrichProjects(
  projects: ProjectLike[],
): Promise<EditorialProjectView[]> {
  if (projects.length === 0) return [];
  const mediaMap = await getMediaForProjects(projects.map((p) => p.id));
  return projects.map((p, i) =>
    toView(p, mediaMap[p.id] ?? [], i + 1, projects.length),
  );
}

/**
 * Cached published archive enriched with cover media dimensions.
 * Invalidated immediately via updateTag("projects") / updateTag("project-media").
 */
export const getCachedPublishedEditorialProjects = cache(
  unstable_cache(
    async (): Promise<EditorialProjectView[]> => {
      const summaries = await listPublishedProjectSummaries();
      return enrichProjects(summaries);
    },
    ["published-editorial-projects"],
    {
      tags: ["projects", "project-media"],
      revalidate: 3600,
    },
  ),
);
