import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { supabaseAdmin } from "./supabase";
import type { Database } from "@/lib/shared/database.types";

export type MediaRow = Database["public"]["Tables"]["project_media"]["Row"];
export type MediaInsert = Database["public"]["Tables"]["project_media"]["Insert"];
export type MediaUpdate = Database["public"]["Tables"]["project_media"]["Update"];

export function ensureMediaPublicUrl(item: MediaRow): MediaRow {
  if (!item.public_url && item.storage_path) {
    const { data } = supabaseAdmin.storage.from("portfolio").getPublicUrl(item.storage_path);
    return { ...item, public_url: data.publicUrl };
  }
  return item;
}

export async function listMediaForProject(projectId: string): Promise<MediaRow[]> {
  const { data, error } = await supabaseAdmin
    .from("project_media")
    .select("id, project_id, storage_path, public_url, alt_text, caption, kind, width, height, sort_order, created_at")
    .eq("project_id", projectId)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`Failed to list project media: ${error.message}`);
  }

  return (data || []).map(ensureMediaPublicUrl);
}

export const getCachedMediaForProject = cache(
  unstable_cache(
    async (projectId: string): Promise<MediaRow[]> => {
      return listMediaForProject(projectId);
    },
    ["project-media-by-project"],
    {
      tags: ["project-media"],
      revalidate: 3600,
    }
  )
);

export async function getMediaForProjects(projectIds: string[]): Promise<Record<string, MediaRow[]>> {
  if (!projectIds.length) return {};

  const { data, error } = await supabaseAdmin
    .from("project_media")
    .select("id, project_id, storage_path, public_url, alt_text, caption, kind, width, height, sort_order, created_at")
    .in("project_id", projectIds)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`Failed to list project media in batch: ${error.message}`);
  }

  const result: Record<string, MediaRow[]> = {};
  for (const rawItem of data || []) {
    const item = ensureMediaPublicUrl(rawItem);
    if (!result[item.project_id]) {
      result[item.project_id] = [];
    }
    result[item.project_id].push(item);
  }

  return result;
}

export async function addProjectMedia(mediaData: MediaInsert): Promise<MediaRow> {
  const { data, error } = await supabaseAdmin
    .from("project_media")
    .insert(mediaData)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to add project media: ${error.message}`);
  }

  return ensureMediaPublicUrl(data);
}

export async function updateProjectMedia(
  mediaId: string,
  updates: MediaUpdate
): Promise<MediaRow> {
  const { data, error } = await supabaseAdmin
    .from("project_media")
    .update(updates)
    .eq("id", mediaId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update project media: ${error.message}`);
  }

  return ensureMediaPublicUrl(data);
}

export async function reorderProjectMedia(mediaIds: string[]): Promise<void> {
  for (let i = 0; i < mediaIds.length; i++) {
    const { error } = await supabaseAdmin
      .from("project_media")
      .update({ sort_order: i })
      .eq("id", mediaIds[i]);

    if (error) {
      throw new Error(`Failed to reorder media item ${mediaIds[i]}: ${error.message}`);
    }
  }
}

export async function deleteProjectMedia(mediaId: string): Promise<MediaRow> {
  const { data, error } = await supabaseAdmin
    .from("project_media")
    .delete()
    .eq("id", mediaId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to delete project media: ${error.message}`);
  }

  return ensureMediaPublicUrl(data);
}

export async function getProjectMediaById(mediaId: string): Promise<MediaRow | null> {
  const { data, error } = await supabaseAdmin
    .from("project_media")
    .select("id, project_id, storage_path, public_url, alt_text, caption, kind, width, height, sort_order, created_at")
    .eq("id", mediaId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to get project media by id: ${error.message}`);
  }

  return data ? ensureMediaPublicUrl(data) : null;
}

export async function getNextMediaSortOrder(projectId: string): Promise<number> {
  const { data: maxSort, error } = await supabaseAdmin
    .from("project_media")
    .select("sort_order")
    .eq("project_id", projectId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to get next media sort order: ${error.message}`);
  }

  return (maxSort?.sort_order ?? -1) + 1;
}

