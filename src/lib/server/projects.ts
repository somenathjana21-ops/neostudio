import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { supabaseAdmin } from "./supabase";
import type { Database } from "@/lib/shared/database.types";

export type ProjectRow = Database["public"]["Tables"]["projects"]["Row"];
export type ProjectSummary = Omit<ProjectRow, "body_md">;
export type ProjectInsert = Database["public"]["Tables"]["projects"]["Insert"];
export type ProjectUpdate = Database["public"]["Tables"]["projects"]["Update"];

const PROJECT_SUMMARY_COLUMNS =
  "id, team_id, slug, title, subtitle, summary, category, tags, cover_url, accent, client_name, year, role, external_url, is_published, is_featured, sort_order, created_by, created_at, updated_at" as const;

export async function listPublishedProjectSummaries(): Promise<ProjectSummary[]> {
  const { data, error } = await supabaseAdmin
    .from("projects")
    .select(PROJECT_SUMMARY_COLUMNS)
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to list published projects: ${error.message}`);
  }

  return data || [];
}

export const getCachedPublishedProjectSummaries = cache(
  unstable_cache(listPublishedProjectSummaries, ["published-project-summaries"], {
    tags: ["projects"],
    revalidate: 3600,
  })
);

export const getCachedPublishedProjectBySlug = cache(
  unstable_cache(
    async (slug: string): Promise<ProjectRow | null> => {
      return getPublishedProjectBySlug(slug);
    },
    ["published-project-by-slug"],
    {
      tags: ["projects"],
      revalidate: 3600,
    }
  )
);

export async function listPublishedProjects(category?: string, tag?: string): Promise<ProjectRow[]> {
  let query = supabaseAdmin
    .from("projects")
    .select("id, team_id, slug, title, subtitle, summary, body_md, category, tags, cover_url, accent, client_name, year, role, external_url, is_published, is_featured, sort_order, created_by, created_at, updated_at")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (category && category !== "all") {
    query = query.eq("category", category);
  }

  if (tag && tag !== "all") {
    query = query.contains("tags", [tag]);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Failed to list published projects: ${error.message}`);
  }

  return data || [];
}

export async function getFeaturedProjects(limit = 6): Promise<ProjectRow[]> {
  const { data, error } = await supabaseAdmin
    .from("projects")
    .select("id, team_id, slug, title, subtitle, summary, body_md, category, tags, cover_url, accent, client_name, year, role, external_url, is_published, is_featured, sort_order, created_by, created_at, updated_at")
    .eq("is_published", true)
    .eq("is_featured", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Failed to list featured projects: ${error.message}`);
  }

  return data || [];
}

export async function getPublishedProjectBySlug(slug: string): Promise<ProjectRow | null> {
  const { data, error } = await supabaseAdmin
    .from("projects")
    .select("id, team_id, slug, title, subtitle, summary, body_md, category, tags, cover_url, accent, client_name, year, role, external_url, is_published, is_featured, sort_order, created_by, created_at, updated_at")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to get project by slug: ${error.message}`);
  }

  return data;
}

export async function listAllProjectsAdmin(teamId?: string): Promise<ProjectRow[]> {
  let query = supabaseAdmin
    .from("projects")
    .select("id, team_id, slug, title, subtitle, summary, body_md, category, tags, cover_url, accent, client_name, year, role, external_url, is_published, is_featured, sort_order, created_by, created_at, updated_at")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (teamId) {
    query = query.eq("team_id", teamId);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Failed to list admin projects: ${error.message}`);
  }

  return data || [];
}

export async function getProjectByIdAdmin(projectId: string): Promise<ProjectRow | null> {
  const { data, error } = await supabaseAdmin
    .from("projects")
    .select("id, team_id, slug, title, subtitle, summary, body_md, category, tags, cover_url, accent, client_name, year, role, external_url, is_published, is_featured, sort_order, created_by, created_at, updated_at")
    .eq("id", projectId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to get project by id: ${error.message}`);
  }

  return data;
}

export async function getProjectBySlugAdmin(slug: string): Promise<ProjectRow | null> {
  const { data, error } = await supabaseAdmin
    .from("projects")
    .select("id, team_id, slug, title, subtitle, summary, body_md, category, tags, cover_url, accent, client_name, year, role, external_url, is_published, is_featured, sort_order, created_by, created_at, updated_at")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to get project by slug: ${error.message}`);
  }

  return data;
}

export async function createProject(projectData: ProjectInsert): Promise<ProjectRow> {
  const { data, error } = await supabaseAdmin
    .from("projects")
    .insert(projectData)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create project: ${error.message}`);
  }

  return data;
}

export async function updateProject(
  projectId: string,
  projectData: ProjectUpdate
): Promise<ProjectRow> {
  const { data, error } = await supabaseAdmin
    .from("projects")
    .update(projectData)
    .eq("id", projectId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update project: ${error.message}`);
  }

  return data;
}

export async function reorderProjects(projectIds: string[]): Promise<void> {
  // Update each project's sort_order based on array index
  for (let i = 0; i < projectIds.length; i++) {
    const { error } = await supabaseAdmin
      .from("projects")
      .update({ sort_order: i })
      .eq("id", projectIds[i]);

    if (error) {
      throw new Error(`Failed to update sort order for ${projectIds[i]}: ${error.message}`);
    }
  }
}

export async function deleteProject(projectId: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from("projects")
    .delete()
    .eq("id", projectId);

  if (error) {
    throw new Error(`Failed to delete project: ${error.message}`);
  }
}

export async function isProjectSlugTaken(slug: string, excludeId?: string): Promise<boolean> {
  let query = supabaseAdmin
    .from("projects")
    .select("id")
    .eq("slug", slug);

  if (excludeId) {
    query = query.neq("id", excludeId);
  }

  const { data, error } = await query.maybeSingle();
  if (error) {
    throw new Error(`Failed to check project slug: ${error.message}`);
  }
  return !!data;
}

export async function getNextProjectSortOrder(): Promise<number> {
  const { data: maxSort, error } = await supabaseAdmin
    .from("projects")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to get next project sort order: ${error.message}`);
  }

  return (maxSort?.sort_order ?? -1) + 1;
}

export async function countDraftProjects(teamId?: string): Promise<number> {
  let query = supabaseAdmin
    .from("projects")
    .select("id", { count: "exact", head: true })
    .eq("is_published", false);

  if (teamId) {
    query = query.eq("team_id", teamId);
  }

  const { count, error } = await query;
  if (error) {
    throw new Error(`Failed to count draft projects: ${error.message}`);
  }
  return count ?? 0;
}

