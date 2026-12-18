"use server";

import "server-only";
import { revalidatePath, updateTag } from "next/cache";
import { requireMember, isRedirectError } from "@/lib/server/auth";
import {
  createProject,
  updateProject,
  reorderProjects,
  deleteProject,
  getProjectByIdAdmin,
  isProjectSlugTaken,
  getNextProjectSortOrder,
  type ProjectRow,
} from "@/lib/server/projects";
import {
  addProjectMedia,
  updateProjectMedia,
  reorderProjectMedia,
  deleteProjectMedia,
  getNextMediaSortOrder,
  type MediaRow,
} from "@/lib/server/projectMedia";
import { uploadPortfolioImage, deletePortfolioImage } from "@/lib/server/storage";
import { recordAuditLog } from "@/lib/server/auditLog";
import {
  projectSchema,
  reorderProjectsSchema,
  reorderProjectMediaSchema,
  toggleProjectFeaturedSchema,
} from "@/lib/shared/schemas";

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
    const taken = await isProjectSlugTaken(slug);
    if (taken) {
      return { ok: false, error: `Slug "${slug}" is already taken by another project.` };
    }

    // Determine next sort_order
    const nextSort = await getNextProjectSortOrder();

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

    updateTag("projects");
    revalidatePath("/panel");
    revalidatePath("/panel/portfolio");
    revalidatePath("/panel", "layout");
    revalidatePath("/work");
    revalidatePath("/");
    revalidatePath("/", "layout");
    return { ok: true, data: newProject };
  } catch (err) {
    if (isRedirectError(err)) throw err;
    const message = err instanceof Error ? err.message : "Failed to create project";
    return { ok: false, error: message };
  }
}

export async function updateProjectAction(
  projectId: string,
  formData: FormData
): Promise<ActionResponse<ProjectRow>> {
  try {
    console.log("[DEBUG] updateProjectAction START:", { projectId });
    const member = await requireMember();

    const existing = await getProjectByIdAdmin(projectId);
    if (!existing || existing.team_id !== member.teamId) {
      console.log("[DEBUG] updateProjectAction: Project not found or access denied", { projectId, memberTeamId: member.teamId, projectTeamId: existing?.team_id });
      return { ok: false, error: "Project not found." };
    }

    console.log("[DEBUG] updateProjectAction: Existing project state:", { 
      id: existing.id, 
      title: existing.title, 
      is_published: existing.is_published, 
      is_featured: existing.is_featured,
      slug: existing.slug
    });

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

    console.log("[DEBUG] updateProjectAction: Form data received:", { 
      title, slug, isPublished, isFeatured, accent, category, year, clientName 
    });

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
      isPublished: isFeatured ? true : isPublished,
      isFeatured,
      sortOrder: existing.sort_order,
    });

    if (!parsed.success) {
      console.log("[DEBUG] updateProjectAction: Validation failed", parsed.error.issues);
      const issue = parsed.error.issues[0]?.message || "Validation failed";
      return { ok: false, error: issue };
    }

    // Slug uniqueness check if slug changed
    if (slug !== existing.slug) {
      const taken = await isProjectSlugTaken(slug, projectId);
      if (taken) {
        console.log("[DEBUG] updateProjectAction: Slug taken", { slug });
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

    console.log("[DEBUG] updateProjectAction: Updated project:", { 
      id: updated.id, 
      title: updated.title, 
      is_published: updated.is_published, 
      is_featured: updated.is_featured,
      slug: updated.slug
    });

    await recordAuditLog({
      memberId: member.id,
      action: "update_project",
      entity: "projects",
      entityId: projectId,
      meta: { title: updated.title, is_published: updated.is_published },
    });

    updateTag("projects");
    console.log("[DEBUG] updateProjectAction: Revalidating paths");
    revalidatePath("/panel");
    revalidatePath("/panel/portfolio");
    revalidatePath("/panel", "layout");
    revalidatePath(`/panel/portfolio/${projectId}`);
    revalidatePath("/work");
    revalidatePath(`/work/${updated.slug}`);
    if (existing.slug !== updated.slug) {
      revalidatePath(`/work/${existing.slug}`);
    }
    revalidatePath("/");
    revalidatePath("/", "layout");
    console.log("[DEBUG] updateProjectAction: Revalidation complete");

    return { ok: true, data: updated };
  } catch (err) {
    if (isRedirectError(err)) throw err;
    const message = err instanceof Error ? err.message : "Failed to update project";
    console.error("[DEBUG] updateProjectAction ERROR:", message);
    return { ok: false, error: message };
  }
}

export async function togglePublishProjectAction(
  projectId: string,
  isPublished: boolean
): Promise<ActionResponse<void>> {
  try {
    console.log("[DEBUG] togglePublishProjectAction START:", { projectId, isPublished });
    const member = await requireMember();

    const existing = await getProjectByIdAdmin(projectId);
    if (!existing || existing.team_id !== member.teamId) {
      console.log("[DEBUG] togglePublishProjectAction: Project not found or access denied", { projectId, memberTeamId: member.teamId, projectTeamId: existing?.team_id });
      return { ok: false, error: "Project not found." };
    }

    console.log("[DEBUG] togglePublishProjectAction: Existing project state:", { 
      id: existing.id, 
      title: existing.title, 
      is_published: existing.is_published, 
      is_featured: existing.is_featured 
    });

    const updated = await updateProject(projectId, {
      is_published: isPublished,
      updated_at: new Date().toISOString(),
    });

    console.log("[DEBUG] togglePublishProjectAction: Updated project:", { 
      id: updated.id, 
      title: updated.title, 
      is_published: updated.is_published, 
      is_featured: updated.is_featured 
    });

    await recordAuditLog({
      memberId: member.id,
      action: isPublished ? "publish_project" : "unpublish_project",
      entity: "projects",
      entityId: projectId,
      meta: { is_published: isPublished },
    });

    console.log("[DEBUG] togglePublishProjectAction: Revalidating paths");
    updateTag("projects");
    revalidatePath("/panel");
    revalidatePath("/panel/portfolio");
    revalidatePath("/panel", "layout");
    revalidatePath(`/panel/portfolio/${projectId}`);
    revalidatePath("/work");
    revalidatePath(`/work/${updated.slug}`);
    revalidatePath("/");
    revalidatePath("/", "layout");
    console.log("[DEBUG] togglePublishProjectAction: Revalidation complete");

    return { ok: true, data: undefined };
  } catch (err) {
    if (isRedirectError(err)) throw err;
    const message = err instanceof Error ? err.message : "Failed to toggle publication status";
    console.error("[DEBUG] togglePublishProjectAction ERROR:", message);
    return { ok: false, error: message };
  }
}

export async function toggleFeaturedProjectAction(
  projectId: string,
  isFeatured: boolean
): Promise<ActionResponse<void>> {
  try {
    console.log("[DEBUG] toggleFeaturedProjectAction START:", { projectId, isFeatured });
    const member = await requireMember();

    const parsed = toggleProjectFeaturedSchema.safeParse({ projectId, isFeatured });
    if (!parsed.success) {
      console.log("[DEBUG] toggleFeaturedProjectAction: Validation failed", parsed.error.issues);
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid input" };
    }

    const existing = await getProjectByIdAdmin(projectId);
    if (!existing || existing.team_id !== member.teamId) {
      console.log("[DEBUG] toggleFeaturedProjectAction: Project not found or access denied", { projectId, memberTeamId: member.teamId, projectTeamId: existing?.team_id });
      return { ok: false, error: "Project not found." };
    }

    console.log("[DEBUG] toggleFeaturedProjectAction: Existing project state:", { 
      id: existing.id, 
      title: existing.title, 
      is_published: existing.is_published, 
      is_featured: existing.is_featured 
    });

    const shouldAutoPublish = isFeatured && !existing.is_published;
    const updatePayload: { is_featured: boolean; is_published?: boolean; updated_at: string } = {
      is_featured: isFeatured,
      updated_at: new Date().toISOString(),
    };
    if (shouldAutoPublish) {
      updatePayload.is_published = true;
    }

    const updated = await updateProject(projectId, updatePayload);

    console.log("[DEBUG] toggleFeaturedProjectAction: Updated project:", { 
      id: updated.id, 
      title: updated.title, 
      is_published: updated.is_published, 
      is_featured: updated.is_featured 
    });

    await recordAuditLog({
      memberId: member.id,
      action: isFeatured ? "feature_project" : "unfeature_project",
      entity: "projects",
      entityId: projectId,
      meta: { is_featured: isFeatured, is_published: updated.is_published, title: existing.title },
    });

    console.log("[DEBUG] toggleFeaturedProjectAction: Revalidating paths");
    updateTag("projects");
    revalidatePath("/panel");
    revalidatePath("/panel/portfolio");
    revalidatePath("/panel", "layout");
    revalidatePath(`/panel/portfolio/${projectId}`);
    revalidatePath("/work");
    revalidatePath(`/work/${updated.slug}`);
    revalidatePath("/");
    revalidatePath("/", "layout");
    console.log("[DEBUG] toggleFeaturedProjectAction: Revalidation complete");

    return { ok: true, data: undefined };
  } catch (err) {
    if (isRedirectError(err)) throw err;
    const message = err instanceof Error ? err.message : "Failed to toggle featured status";
    console.error("[DEBUG] toggleFeaturedProjectAction ERROR:", message);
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

    updateTag("projects");
    revalidatePath("/panel");
    revalidatePath("/panel/portfolio");
    revalidatePath("/panel", "layout");
    revalidatePath("/work");
    revalidatePath("/");
    revalidatePath("/", "layout");

    return { ok: true, data: undefined };
  } catch (err) {
    if (isRedirectError(err)) throw err;
    const message = err instanceof Error ? err.message : "Failed to reorder projects";
    return { ok: false, error: message };
  }
}

export async function deleteProjectAction(
  projectId: string
): Promise<ActionResponse<void>> {
  try {
    const member = await requireMember();

    const existing = await getProjectByIdAdmin(projectId);
    if (!existing || existing.team_id !== member.teamId) {
      return { ok: false, error: "Project not found." };
    }

    await deleteProject(projectId);

    await recordAuditLog({
      memberId: member.id,
      action: "delete_project",
      entity: "projects",
      entityId: projectId,
      meta: {},
    });

    updateTag("projects");
    updateTag("project-media");
    revalidatePath("/panel");
    revalidatePath("/panel/portfolio");
    revalidatePath("/panel", "layout");
    revalidatePath("/work");
    revalidatePath(`/work/${existing.slug}`);
    revalidatePath("/");
    revalidatePath("/", "layout");

    return { ok: true, data: undefined };
  } catch (err) {
    if (isRedirectError(err)) throw err;
    const message = err instanceof Error ? err.message : "Failed to delete project";
    return { ok: false, error: message };
  }
}

// ------------------------------------------------------------- Project Media Actions
export async function uploadProjectMediaBatchAction(
  formData: FormData
): Promise<ActionResponse<MediaRow[]>> {
  try {
    const member = await requireMember();

    const projectId = formData.get("projectId") as string;
    if (!projectId) {
      return { ok: false, error: "Missing project ID" };
    }

    const project = await getProjectByIdAdmin(projectId);
    if (!project || project.team_id !== member.teamId) {
      return { ok: false, error: "Project not found." };
    }

    // Support both multiple ("files") and single ("file")
    let rawFiles = formData.getAll("files") as File[];
    if (rawFiles.length === 0) {
      rawFiles = formData.getAll("file") as File[];
    }
    const validFiles = rawFiles.filter((f) => f && f.size > 0);

    if (validFiles.length === 0) {
      return { ok: false, error: "Please select at least one image file to upload." };
    }

    const inputAlt = (formData.get("altText") as string)?.trim();
    const caption = (formData.get("caption") as string)?.trim() || null;

    let nextSort = await getNextMediaSortOrder(projectId);
    const uploadedRows: MediaRow[] = [];
    let firstPublicUrl: string | null = null;

    for (let i = 0; i < validFiles.length; i++) {
      const file = validFiles[i];
      const cleanFileName = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ").trim();

      // Accessible alt text: user input if provided, or generated from project title + filename
      let altText = inputAlt || `${project.title} - ${cleanFileName || "deliverable"}`;
      if (inputAlt && validFiles.length > 1) {
        altText = `${inputAlt} (${i + 1}/${validFiles.length})`;
      }

      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const uploadResult = await uploadPortfolioImage(
        projectId,
        buffer,
        file.name,
        file.type
      );

      const publicUrl = uploadResult.publicUrl || null;
      if (!firstPublicUrl && publicUrl) {
        firstPublicUrl = publicUrl;
      }

      const inserted = await addProjectMedia({
        project_id: projectId,
        storage_path: uploadResult.path,
        public_url: publicUrl,
        alt_text: altText,
        caption,
        kind: "image",
        sort_order: nextSort++,
      });

      uploadedRows.push(inserted);

      await recordAuditLog({
        memberId: member.id,
        action: "upload_project_media",
        entity: "project_media",
        entityId: inserted.id,
        meta: { project_id: projectId, alt_text: altText, file_name: file.name },
      });
    }

    // Auto-cover: If project has no cover image yet, automatically set first uploaded image as cover
    if (!project.cover_url && firstPublicUrl) {
      await updateProject(projectId, { cover_url: firstPublicUrl });
    }

    updateTag("project-media");
    updateTag("projects");
    revalidatePath(`/panel/portfolio/${projectId}`);
    revalidatePath(`/panel/portfolio`);
    revalidatePath(`/work/${project.slug}`);
    revalidatePath("/work");
    revalidatePath("/");
    revalidatePath("/", "layout");

    return { ok: true, data: uploadedRows };
  } catch (err) {
    if (isRedirectError(err)) throw err;
    const message = err instanceof Error ? err.message : "Failed to upload images";
    return { ok: false, error: message };
  }
}

export async function uploadProjectMediaAction(
  formData: FormData
): Promise<ActionResponse<MediaRow>> {
  const batchRes = await uploadProjectMediaBatchAction(formData);
  if (!batchRes.ok) {
    return { ok: false, error: batchRes.error };
  }
  if (!batchRes.data || batchRes.data.length === 0) {
    return { ok: false, error: "No image was uploaded" };
  }
  return { ok: true, data: batchRes.data[0] };
}

export async function uploadProjectCoverAction(
  projectId: string,
  formData: FormData
): Promise<ActionResponse<ProjectRow>> {
  try {
    const member = await requireMember();

    if (!projectId) {
      return { ok: false, error: "Missing project ID" };
    }

    const project = await getProjectByIdAdmin(projectId);
    if (!project || project.team_id !== member.teamId) {
      return { ok: false, error: "Project not found." };
    }

    const file = formData.get("file") as File | null;
    if (!file || file.size === 0) {
      return { ok: false, error: "Please select a cover image file to upload." };
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploadResult = await uploadPortfolioImage(
      projectId,
      buffer,
      file.name,
      file.type
    );

    const coverUrl = uploadResult.publicUrl || null;
    const updated = await updateProject(projectId, {
      cover_url: coverUrl,
      updated_at: new Date().toISOString(),
    });

    await recordAuditLog({
      memberId: member.id,
      action: "update_project",
      entity: "projects",
      entityId: projectId,
      meta: { title: updated.title, cover_url: coverUrl },
    });

    updateTag("projects");
    revalidatePath(`/panel/portfolio/${projectId}`);
    revalidatePath(`/panel/portfolio`);
    revalidatePath(`/work/${updated.slug}`);
    revalidatePath("/work");
    revalidatePath("/");
    revalidatePath("/", "layout");

    return { ok: true, data: updated };
  } catch (err) {
    if (isRedirectError(err)) throw err;
    const message = err instanceof Error ? err.message : "Failed to upload cover image";
    return { ok: false, error: message };
  }
}

export async function setProjectCoverFromMediaAction(
  projectId: string,
  coverUrl: string
): Promise<ActionResponse<ProjectRow>> {
  try {
    const member = await requireMember();

    if (!projectId) {
      return { ok: false, error: "Missing project ID" };
    }

    const project = await getProjectByIdAdmin(projectId);
    if (!project || project.team_id !== member.teamId) {
      return { ok: false, error: "Project not found." };
    }

    if (!coverUrl?.trim()) {
      return { ok: false, error: "Invalid cover URL" };
    }

    const updated = await updateProject(projectId, {
      cover_url: coverUrl.trim(),
      updated_at: new Date().toISOString(),
    });

    await recordAuditLog({
      memberId: member.id,
      action: "update_project",
      entity: "projects",
      entityId: projectId,
      meta: { title: updated.title, cover_url: coverUrl },
    });

    updateTag("projects");
    revalidatePath(`/panel/portfolio/${projectId}`);
    revalidatePath(`/panel/portfolio`);
    revalidatePath(`/work/${updated.slug}`);
    revalidatePath("/work");
    revalidatePath("/");
    revalidatePath("/", "layout");

    return { ok: true, data: updated };
  } catch (err) {
    if (isRedirectError(err)) throw err;
    const message = err instanceof Error ? err.message : "Failed to set cover image";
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

    const project = await getProjectByIdAdmin(projectId);
    if (!project || project.team_id !== member.teamId) {
      return { ok: false, error: "Project not found." };
    }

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

    updateTag("project-media");
    revalidatePath(`/panel/portfolio/${projectId}`);
    revalidatePath(`/work/${project.slug}`);
    revalidatePath("/work");
    return { ok: true, data: updated };
  } catch (err) {
    if (isRedirectError(err)) throw err;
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

    const project = await getProjectByIdAdmin(projectId);
    if (!project || project.team_id !== member.teamId) {
      return { ok: false, error: "Project not found." };
    }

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

    updateTag("project-media");
    revalidatePath(`/panel/portfolio/${projectId}`);
    revalidatePath(`/work/${project.slug}`);
    revalidatePath("/work");
    return { ok: true, data: undefined };
  } catch (err) {
    if (isRedirectError(err)) throw err;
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

    const project = await getProjectByIdAdmin(projectId);
    if (!project || project.team_id !== member.teamId) {
      return { ok: false, error: "Project not found." };
    }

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

    updateTag("project-media");
    revalidatePath(`/panel/portfolio/${projectId}`);
    revalidatePath(`/work/${project.slug}`);
    revalidatePath("/work");
    return { ok: true, data: undefined };
  } catch (err) {
    if (isRedirectError(err)) throw err;
    const message = err instanceof Error ? err.message : "Failed to delete media item";
    return { ok: false, error: message };
  }
}
