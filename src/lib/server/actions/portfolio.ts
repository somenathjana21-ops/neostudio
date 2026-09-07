"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { requireMember } from "@/lib/server/auth";
import {
  createProject,
  updateProject,
  reorderProjects,
  deleteProject,
  getProjectByIdAdmin,
  type ProjectRow,
} from "@/lib/server/projects";
import {
  addProjectMedia,
  updateProjectMedia,
  reorderProjectMedia,
  deleteProjectMedia,
  type MediaRow,
} from "@/lib/server/projectMedia";
import { uploadPortfolioImage, deletePortfolioImage } from "@/lib/server/storage";
import { recordAuditLog } from "@/lib/server/auditLog";
import {
  projectSchema,
  reorderProjectsSchema,
  reorderProjectMediaSchema,
} from "@/lib/shared/schemas";
import { supabaseAdmin } from "@/lib/server/supabase";

export type ActionResponse<T> = { ok: true; data: T } | { ok: false; error: string };

export async function createProjectAction(
  formData: FormData
): Promise<ActionResponse<ProjectRow>> {
  try {
    const member = await requireMember();

    const title = formData.get("title") as string;
    const slug = (formData.get("slug") as string)?.toLowerCase().trim();
    const accent = (formData.get("accent") as string) || "acid";
    const category = (formData.get("category") as string) || null;

    if (!title?.trim()) {
      return { ok: false, error: "Project title is required." };
    }
    if (!slug?.trim() || !/^[a-z0-9-]+$/.test(slug)) {
      return { ok: false, error: "Valid slug containing only lowercase letters, numbers, and hyphens is required." };
    }

    // Check slug uniqueness
    const { data: existing } = await supabaseAdmin
      .from("projects")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();

    if (existing) {
      return { ok: false, error: `Slug "${slug}" is already taken by another project.` };
    }

    // Determine next sort_order
    const { data: maxSort } = await supabaseAdmin
      .from("projects")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();

    const nextSort = (maxSort?.sort_order ?? -1) + 1;

    const newProject = await createProject({
      team_id: member.teamId,
      title: title.trim(),
      slug,
      accent,
      category,
      sort_order: nextSort,
      is_published: false,
      is_featured: false,
      tags: [],
      created_by: member.id,
    });

    await recordAuditLog({
      memberId: member.id,
      action: "create_project",
      entity: "projects",
      entityId: newProject.id,
      meta: { title: newProject.title, slug: newProject.slug },
    });

    revalidatePath("/panel/portfolio");
    revalidatePath("/work");
    return { ok: true, data: newProject };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create project";
    return { ok: false, error: message };
  }
}

export async function updateProjectAction(
  projectId: string,
  formData: FormData
): Promise<ActionResponse<ProjectRow>> {
  try {
    const member = await requireMember();

    const existing = await getProjectByIdAdmin(projectId);
    if (!existing) {
      return { ok: false, error: "Project not found." };
    }

    const title = formData.get("title") as string;
    const slug = (formData.get("slug") as string)?.toLowerCase().trim();
    const subtitle = (formData.get("subtitle") as string) || null;
    const summary = (formData.get("summary") as string) || null;
    const bodyMd = (formData.get("bodyMd") as string) || null;
    const category = (formData.get("category") as string) || null;
    const tagsRaw = (formData.get("tags") as string) || "";
    const tags = tagsRaw
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const coverUrl = (formData.get("coverUrl") as string) || null;
    const accent = (formData.get("accent") as string) || "acid";
    const clientName = (formData.get("clientName") as string) || null;
    const yearRaw = formData.get("year") as string;
    const year = yearRaw ? parseInt(yearRaw, 10) : null;
    const role = (formData.get("role") as string) || null;
    const externalUrl = (formData.get("externalUrl") as string) || null;
    const isPublished = formData.get("isPublished") === "true";
    const isFeatured = formData.get("isFeatured") === "true";

    const parsed = projectSchema.safeParse({
      title,
      slug,
      subtitle,
      summary,
      bodyMd,
      category,
      tags,
      coverUrl,
      accent,
      clientName,
      year: year || undefined,
      role,
      externalUrl: externalUrl || undefined,
      isPublished,
      isFeatured,
      sortOrder: existing.sort_order,
    });

    if (!parsed.success) {
      const issue = parsed.error.issues[0]?.message || "Validation failed";
      return { ok: false, error: issue };
    }

    // Slug uniqueness check if slug changed
    if (slug !== existing.slug) {
      const { data: conflict } = await supabaseAdmin
        .from("projects")
        .select("id")
        .eq("slug", slug)
        .neq("id", projectId)
        .maybeSingle();

      if (conflict) {
        return { ok: false, error: `Slug "${slug}" is already in use by another project.` };
      }
    }

    const updated = await updateProject(projectId, {
      title: parsed.data.title,
      slug: parsed.data.slug,
      subtitle: parsed.data.subtitle ?? null,
      summary: parsed.data.summary ?? null,
      body_md: parsed.data.bodyMd ?? null,
      category: parsed.data.category ?? null,
      tags: parsed.data.tags,
      cover_url: parsed.data.coverUrl ?? null,
      accent: parsed.data.accent,
      client_name: parsed.data.clientName ?? null,
      year: parsed.data.year ?? null,
      role: parsed.data.role ?? null,
      external_url: parsed.data.externalUrl ?? null,
      is_published: parsed.data.isPublished,
      is_featured: parsed.data.isFeatured,
      updated_at: new Date().toISOString(),
    });

    await recordAuditLog({
      memberId: member.id,
      action: "update_project",
      entity: "projects",
      entityId: projectId,
      meta: { title: updated.title, is_published: updated.is_published },
    });

    revalidatePath("/panel/portfolio");
    revalidatePath(`/panel/portfolio/${projectId}`);
    revalidatePath("/work");
    revalidatePath(`/work/${updated.slug}`);
    revalidatePath("/");

    return { ok: true, data: updated };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update project";
    return { ok: false, error: message };
  }
}

export async function togglePublishProjectAction(
  projectId: string,
  isPublished: boolean
): Promise<ActionResponse<void>> {
  try {
    const member = await requireMember();

    const updated = await updateProject(projectId, {
      is_published: isPublished,
      updated_at: new Date().toISOString(),
    });

    await recordAuditLog({
      memberId: member.id,
      action: isPublished ? "publish_project" : "unpublish_project",
      entity: "projects",
      entityId: projectId,
      meta: { is_published: isPublished },
    });

    revalidatePath("/panel/portfolio");
    revalidatePath(`/panel/portfolio/${projectId}`);
    revalidatePath("/work");
    revalidatePath(`/work/${updated.slug}`);
    revalidatePath("/");

    return { ok: true, data: undefined };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to toggle publication status";
    return { ok: false, error: message };
  }
}

export async function reorderProjectsAction(
  projectIds: string[]
): Promise<ActionResponse<void>> {
  try {
    const member = await requireMember();

    const parsed = reorderProjectsSchema.safeParse({ projectIds });
    if (!parsed.success) {
      return { ok: false, error: "Invalid project IDs array" };
    }

    await reorderProjects(projectIds);

    await recordAuditLog({
      memberId: member.id,
      action: "reorder_projects",
      entity: "projects",
      entityId: projectIds[0],
      meta: { count: projectIds.length },
    });

    revalidatePath("/panel/portfolio");
    revalidatePath("/work");
    revalidatePath("/");

    return { ok: true, data: undefined };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to reorder projects";
    return { ok: false, error: message };
  }
}

export async function deleteProjectAction(
  projectId: string
): Promise<ActionResponse<void>> {
  try {
    const member = await requireMember();

    await deleteProject(projectId);

    await recordAuditLog({
      memberId: member.id,
      action: "delete_project",
      entity: "projects",
      entityId: projectId,
      meta: {},
    });

    revalidatePath("/panel/portfolio");
    revalidatePath("/work");
    revalidatePath("/");

    return { ok: true, data: undefined };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to delete project";
    return { ok: false, error: message };
  }
}

// ------------------------------------------------------------- Project Media Actions
export async function uploadProjectMediaAction(
  formData: FormData
): Promise<ActionResponse<MediaRow>> {
  try {
    const member = await requireMember();

    const projectId = formData.get("projectId") as string;
    const file = formData.get("file") as File | null;
    const altText = (formData.get("altText") as string)?.trim();
    const caption = (formData.get("caption") as string)?.trim() || null;

    if (!projectId) {
      return { ok: false, error: "Missing project ID" };
    }
    if (!file || file.size === 0) {
      return { ok: false, error: "Please select an image file to upload." };
    }

    // MANDATORY ACCESSIBILITY REQUIREMENT: alt text cannot be empty!
    if (!altText) {
      return { ok: false, error: "Alt text is strictly required for every image. Please provide a description." };
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploadResult = await uploadPortfolioImage(
      projectId,
      buffer,
      file.name,
      file.type || "image/jpeg"
    );

    // Get current max sort_order
    const { data: maxSort } = await supabaseAdmin
      .from("project_media")
      .select("sort_order")
      .eq("project_id", projectId)
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();

    const nextSort = (maxSort?.sort_order ?? -1) + 1;

    const inserted = await addProjectMedia({
      project_id: projectId,
      storage_path: uploadResult.path,
      public_url: uploadResult.publicUrl || null,
      alt_text: altText,
      caption: caption || null,
      kind: "image",
      sort_order: nextSort,
    });

    await recordAuditLog({
      memberId: member.id,
      action: "upload_project_media",
      entity: "project_media",
      entityId: inserted.id,
      meta: { project_id: projectId, alt_text: altText },
    });

    revalidatePath(`/panel/portfolio/${projectId}`);
    return { ok: true, data: inserted };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to upload image";
    return { ok: false, error: message };
  }
}

export async function updateProjectMediaAction(
  mediaId: string,
  projectId: string,
  altText: string,
  caption?: string
): Promise<ActionResponse<MediaRow>> {
  try {
    const member = await requireMember();

    // STRICT ALT TEXT REQUIREMENT
    if (!altText || !altText.trim()) {
      return { ok: false, error: "Alt text is required and cannot be blank." };
    }

    const updated = await updateProjectMedia(mediaId, {
      alt_text: altText.trim(),
      caption: caption?.trim() || null,
    });

    await recordAuditLog({
      memberId: member.id,
      action: "update_project_media",
      entity: "project_media",
      entityId: mediaId,
      meta: { project_id: projectId },
    });

    revalidatePath(`/panel/portfolio/${projectId}`);
    return { ok: true, data: updated };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update image details";
    return { ok: false, error: message };
  }
}

export async function reorderProjectMediaAction(
  projectId: string,
  mediaIds: string[]
): Promise<ActionResponse<void>> {
  try {
    const member = await requireMember();

    const parsed = reorderProjectMediaSchema.safeParse({ mediaIds });
    if (!parsed.success) {
      return { ok: false, error: "Invalid media IDs list" };
    }

    await reorderProjectMedia(mediaIds);

    await recordAuditLog({
      memberId: member.id,
      action: "reorder_project_media",
      entity: "project_media",
      entityId: mediaIds[0],
      meta: { project_id: projectId },
    });

    revalidatePath(`/panel/portfolio/${projectId}`);
    return { ok: true, data: undefined };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to reorder media";
    return { ok: false, error: message };
  }
}

export async function deleteProjectMediaAction(
  mediaId: string,
  projectId: string,
  storagePath: string
): Promise<ActionResponse<void>> {
  try {
    const member = await requireMember();

    await deleteProjectMedia(mediaId);
    if (storagePath) {
      await deletePortfolioImage(storagePath).catch(() => {});
    }

    await recordAuditLog({
      memberId: member.id,
      action: "delete_project_media",
      entity: "project_media",
      entityId: mediaId,
      meta: { project_id: projectId },
    });

    revalidatePath(`/panel/portfolio/${projectId}`);
    return { ok: true, data: undefined };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to delete media item";
    return { ok: false, error: message };
  }
}
