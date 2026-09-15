"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ProjectRow } from "@/lib/server/projects";
import {
  createProjectAction,
  togglePublishProjectAction,
  toggleFeaturedProjectAction,
  reorderProjectsAction,
  deleteProjectAction,
} from "@/lib/server/actions/portfolio";
import { Tag } from "@/components/ui/Tag";
import { Button } from "@/components/ui/Button";
import { Barcode } from "@/components/ui/Barcode";
import { SURFACES, type SurfaceKey } from "@/lib/shared/palette";

import type { ClientRow } from "@/lib/server/clients";

interface PortfolioClientProps {
  initialProjects: ProjectRow[];
  initialClientForDraft?: ClientRow;
}

export default function PortfolioClient({
  initialProjects,
  initialClientForDraft,
}: PortfolioClientProps) {
  const router = useRouter();
  const [projects, setProjects] = useState<ProjectRow[]>(initialProjects);
  const [isCreating, setIsCreating] = useState(Boolean(initialClientForDraft));
  const [newTitle, setNewTitle] = useState(
    initialClientForDraft ? initialClientForDraft.name : ""
  );
  const [newSlug, setNewSlug] = useState(() => {
    if (!initialClientForDraft) return "";
    return initialClientForDraft.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  });
  const [newCategory, setNewCategory] = useState("web");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Auto-generate slug from title
  function handleTitleChange(val: string) {
    setNewTitle(val);
    const generated = val
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    setNewSlug(generated);
  }

  async function handleCreateProject(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim() || !newSlug.trim()) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const fd = new FormData();
      fd.append("title", newTitle.trim());
      fd.append("slug", newSlug.trim());
      fd.append("category", newCategory);
      if (initialClientForDraft?.accent_color) {
        fd.append("accent", initialClientForDraft.accent_color);
      }

      const res = await createProjectAction(fd);
      if (res.ok) {
        setProjects((prev) => [...prev, res.data]);
        setIsCreating(false);
        setNewTitle("");
        setNewSlug("");
        router.push(`/panel/portfolio/${res.data.id}`);
      } else {
        setErrorMessage(res.error);
      }
    } catch {
      setErrorMessage("Network error creating project.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleTogglePublish(project: ProjectRow) {
    const nextState = !project.is_published;
    setActionLoadingId(project.id);
    setErrorMessage(null);

    try {
      const res = await togglePublishProjectAction(project.id, nextState);
      if (res.ok) {
        setProjects((prev) =>
          prev.map((p) =>
            p.id === project.id ? { ...p, is_published: nextState } : p
          )
        );
        router.refresh();
      } else {
        setErrorMessage(res.error);
      }
    } catch {
      setErrorMessage("Failed to update publication status.");
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleToggleFeatured(project: ProjectRow) {
    const nextState = !project.is_featured;
    setActionLoadingId(project.id);
    setErrorMessage(null);

    try {
      const res = await toggleFeaturedProjectAction(project.id, nextState);
      if (res.ok) {
        setProjects((prev) =>
          prev.map((p) =>
            p.id === project.id
              ? {
                  ...p,
                  is_featured: nextState,
                  is_published: nextState ? true : p.is_published,
                }
              : p
          )
        );
        router.refresh();
      } else {
        setErrorMessage(res.error);
      }
    } catch {
      setErrorMessage("Failed to update featured status.");
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleMove(index: number, direction: "up" | "down") {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= projects.length) return;

    const nextProjects = [...projects];
    const temp = nextProjects[index];
    nextProjects[index] = nextProjects[targetIndex];
    nextProjects[targetIndex] = temp;

    setProjects(nextProjects);

    try {
      const projectIds = nextProjects.map((p) => p.id);
      const res = await reorderProjectsAction(projectIds);
      if (!res.ok) {
        setErrorMessage(res.error);
      } else {
        router.refresh();
      }
    } catch {
      setErrorMessage("Failed to persist project reordering.");
    }
  }

  async function handleDelete(project: ProjectRow) {
    const confirm = window.confirm(
      `Delete project "${project.title}" permanently?\n\nThis action cannot be undone.`
    );
    if (!confirm) return;

    setActionLoadingId(project.id);
    setErrorMessage(null);

    try {
      const res = await deleteProjectAction(project.id);
      if (res.ok) {
        setProjects((prev) => prev.filter((p) => p.id !== project.id));
        router.refresh();
      } else {
        setErrorMessage(res.error);
      }
    } catch {
      setErrorMessage("Failed to delete project.");
    } finally {
      setActionLoadingId(null);
    }
  }

  return (
    <div className="flex-1 overflow-y-auto bg-paper p-4 sm:p-8">
      {/* Header */}
      <div className="mb-8 border-b-3 border-ink pb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs uppercase font-bold text-muted tracking-wider">
                PORTFOLIO DIRECTORY
              </span>
              <Tag surface="acid" size="sm">
                ADMIN WORKSPACE
              </Tag>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-black uppercase text-ink tracking-tight mt-1">
              SHOWCASE PROJECTS
            </h1>
            <p className="font-mono text-xs text-muted mt-1">
              Order, publish toggles, case studies, and gallery management. Reorder changes reflect live on public routes.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="solid"
              onClick={() => setIsCreating(true)}
              className="font-mono text-xs font-bold"
            >
              + NEW PROJECT
            </Button>
            <div className="hidden lg:block">
              <Barcode height={30} width={130} />
            </div>
          </div>
        </div>
      </div>

      {/* Error alert */}
      {errorMessage && (
        <div
          role="alert"
          className="mb-6 flex items-start justify-between border-3 border-ink bg-danger p-4 text-paper shadow-[4px_4px_0_0_var(--color-ink)]"
        >
          <div className="flex items-center gap-3">
            <span className="text-xl">⚠</span>
            <div>
              <div className="font-mono text-xs font-bold uppercase tracking-wider">
                PORTFOLIO ERROR
              </div>
              <div className="font-sans text-sm font-semibold mt-0.5">
                {errorMessage}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="font-mono text-xs font-bold uppercase underline hover:opacity-80 cursor-pointer"
          >
            DISMISS ✕
          </button>
        </div>
      )}

      {/* Projects Table / Cards */}
      {projects.length === 0 ? (
        <div className="border-3 border-dashed border-ink p-12 text-center bg-paper-dark">
          <div className="font-display text-xl uppercase font-bold text-ink mb-2">
            NO PROJECTS RECORDED
          </div>
          <p className="font-sans text-sm text-muted mb-6">
            Create your first case study draft or convert from an active client deliverable.
          </p>
          <Button
            type="button"
            variant="solid"
            onClick={() => setIsCreating(true)}
            className="font-mono text-xs font-bold"
          >
            + CREATE FIRST PROJECT
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map((project, index) => {
            const isLoading = actionLoadingId === project.id;
            const accentKey = (project.accent in SURFACES
              ? project.accent
              : "acid") as SurfaceKey;
            const accentDef = SURFACES[accentKey];

            return (
              <div
                key={project.id}
                className="border-3 border-ink bg-paper p-4 sm:p-5 shadow-[4px_4px_0_0_var(--color-ink)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  {/* Left: Reorder controls + Info */}
                  <div className="flex items-center gap-4 min-w-[280px]">
                    {/* Reorder Buttons */}
                    <div className="flex flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => handleMove(index, "up")}
                        disabled={index === 0}
                        className="border border-ink bg-paper min-h-[44px] min-w-[44px] flex items-center justify-center font-mono text-xs font-bold hover:bg-acid disabled:opacity-30 cursor-pointer"
                        title="Move Up"
                        aria-label={`Move project "${project.title}" up`}
                      >
                        ▲
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMove(index, "down")}
                        disabled={index === projects.length - 1}
                        className="border border-ink bg-paper min-h-[44px] min-w-[44px] flex items-center justify-center font-mono text-xs font-bold hover:bg-acid disabled:opacity-30 cursor-pointer"
                        title="Move Down"
                        aria-label={`Move project "${project.title}" down`}
                      >
                        ▼
                      </button>
                    </div>

                    {/* Accent pill indicator */}
                    <div
                      className="h-10 w-3 border-2 border-ink shadow-[1px_1px_0_0_var(--color-ink)] shrink-0"
                      style={{ backgroundColor: accentDef.bg }}
                      title={`Accent: ${project.accent}`}
                    />

                    <div>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/panel/portfolio/${project.id}`}
                          className="font-display text-lg font-bold uppercase text-ink hover:underline tracking-tight"
                        >
                          {project.title}
                        </Link>
                        {project.is_featured && (
                          <span className="border border-ink bg-acid px-1.5 py-0.2 font-mono text-[9px] font-bold text-ink uppercase shadow-[1px_1px_0_0_var(--color-ink)]">
                            ★ FEATURED
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 mt-1 font-mono text-xs text-muted">
                        <span>slug: /{project.slug}</span>
                        {project.category && (
                          <>
                            <span>•</span>
                            <span className="uppercase">{project.category}</span>
                          </>
                        )}
                        {project.client_name && (
                          <>
                            <span>•</span>
                            <span>{project.client_name}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Middle: Publication & Featured Status */}
                  <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                    <Tag
                      surface={project.is_published ? "acid" : "paper"}
                      size="sm"
                    >
                      {project.is_published ? "● PUBLISHED" : "○ DRAFT"}
                    </Tag>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleTogglePublish(project)}
                      disabled={isLoading}
                      className="font-mono text-xs font-bold"
                    >
                      {project.is_published ? "UNPUBLISH" : "PUBLISH NOW"}
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleFeatured(project)}
                      disabled={isLoading}
                      className={`font-mono text-xs font-bold ${
                        project.is_featured
                          ? "bg-acid text-ink shadow-[2px_2px_0_0_var(--color-ink)]"
                          : ""
                      }`}
                      title={
                        project.is_featured
                          ? "Featured on homepage hero strip and showcase (click to remove)"
                          : "Feature on homepage hero strip and showcase (click to feature)"
                      }
                    >
                      {project.is_featured ? "★ FEATURED" : "☆ FEATURE"}
                    </Button>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/panel/portfolio/${project.id}`}
                      className="border-2 border-ink bg-paper px-3 py-1.5 font-mono text-xs font-bold text-ink uppercase shadow-[2px_2px_0_0_var(--color-ink)] hover:bg-paper-dark active:translate-x-0.5 active:translate-y-0.5"
                    >
                      EDIT ✎
                    </Link>

                    <Link
                      href={
                        project.is_published
                          ? `/work/${project.slug}`
                          : `/work/${project.slug}?preview=true`
                      }
                      target="_blank"
                      className="border-2 border-ink bg-paper-dark px-3 py-1.5 font-mono text-xs font-bold text-ink uppercase shadow-[2px_2px_0_0_var(--color-ink)] hover:bg-acid active:translate-x-0.5 active:translate-y-0.5"
                    >
                      PREVIEW ↗
                    </Link>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(project)}
                      disabled={isLoading}
                      className="font-mono text-xs font-bold text-danger hover:bg-danger hover:text-paper"
                    >
                      DELETE
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ------------------------------------------------------------- Create Project Modal */}
      {isCreating && (
        <div
          role="presentation"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-4 backdrop-blur-xs"
          onClick={() => setIsCreating(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-project-title"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg border-3 border-ink bg-paper p-6 shadow-[8px_8px_0_0_var(--color-ink)]"
          >
            <div className="flex items-center justify-between border-b-3 border-ink pb-3 mb-4">
              <h2
                id="create-project-title"
                className="font-display text-xl font-bold uppercase tracking-tight text-ink"
              >
                CREATE PROJECT DRAFT
              </h2>
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="font-mono text-xs font-bold uppercase hover:text-danger cursor-pointer min-h-[44px] min-w-[44px] inline-flex items-center justify-center"
                aria-label="Close modal"
              >
                [ESC / ✕]
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label
                  htmlFor="project-title-input"
                  className="block font-mono text-xs font-bold uppercase text-ink mb-1"
                >
                  PROJECT TITLE
                </label>
                <input
                  id="project-title-input"
                  type="text"
                  required
                  placeholder="e.g. Apex Protocol Flagship"
                  value={newTitle}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2.5 font-sans text-sm text-ink focus:outline-hidden focus:bg-paper"
                />
              </div>

              <div>
                <label
                  htmlFor="project-slug-input"
                  className="block font-mono text-xs font-bold uppercase text-ink mb-1"
                >
                  URL SLUG (`/work/[slug]`)
                </label>
                <input
                  id="project-slug-input"
                  type="text"
                  required
                  placeholder="e.g. apex-protocol-flagship"
                  value={newSlug}
                  onChange={(e) => setNewSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, ""))}
                  className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2.5 font-mono text-sm text-ink focus:outline-hidden focus:bg-paper"
                />
              </div>

              <div>
                <label
                  htmlFor="project-category-select"
                  className="block font-mono text-xs font-bold uppercase text-ink mb-1"
                >
                  PRIMARY CATEGORY
                </label>
                <select
                  id="project-category-select"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2.5 font-mono text-xs text-ink focus:outline-hidden"
                >
                  <option value="web">Web & Digital</option>
                  <option value="identity">Brand Identity</option>
                  <option value="motion">Motion & 3D</option>
                  <option value="protocol">Protocol & DeFi</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsCreating(false)}
                >
                  CANCEL
                </Button>
                <Button
                  type="submit"
                  variant="solid"
                  size="sm"
                  disabled={isSubmitting || !newTitle.trim() || !newSlug.trim()}
                  className="font-mono text-xs font-bold"
                >
                  {isSubmitting ? "CREATING..." : "CREATE & EDIT →"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
