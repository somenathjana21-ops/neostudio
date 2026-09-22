"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ProjectRow } from "@/lib/server/projects";
import type { MediaRow } from "@/lib/server/projectMedia";
import {
  updateProjectAction,
  togglePublishProjectAction,
  toggleFeaturedProjectAction,
  uploadProjectMediaBatchAction,
  uploadProjectCoverAction,
  setProjectCoverFromMediaAction,
  updateProjectMediaAction,
  reorderProjectMediaAction,
  deleteProjectMediaAction,
} from "@/lib/server/actions/portfolio";
import { Tag } from "@/components/ui/Tag";
import { Button } from "@/components/ui/Button";
import { SURFACES, type SurfaceKey } from "@/lib/shared/palette";

interface ProjectEditorProps {
  project: ProjectRow;
  initialMedia: MediaRow[];
}

const PALETTE_KEYS: SurfaceKey[] = [
  "acid",
  "bubble",
  "aqua",
  "lemon",
  "flare",
  "electric",
  "violet",
  "ink",
  "paper",
];

export default function ProjectEditorClient({
  project,
  initialMedia,
}: ProjectEditorProps) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: project.title,
    slug: project.slug,
    subtitle: project.subtitle || "",
    summary: project.summary || "",
    bodyMd: project.body_md || "",
    category: project.category || "web",
    tags: project.tags.join(", "),
    coverUrl: project.cover_url || "",
    accent: (project.accent in SURFACES ? project.accent : "acid") as SurfaceKey,
    clientName: project.client_name || "",
    year: project.year ? String(project.year) : "2026",
    role: project.role || "",
    externalUrl: project.external_url || "",
    isPublished: project.is_published,
    isFeatured: project.is_featured,
  });

  const [mediaList, setMediaList] = useState<MediaRow[]>(initialMedia);
  const [activeTab, setActiveTab] = useState<"metadata" | "body" | "media">("metadata");
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Sync mediaList when initialMedia prop updates from server revalidation
  const [prevInitialMedia, setPrevInitialMedia] = useState(initialMedia);
  if (initialMedia !== prevInitialMedia) {
    setPrevInitialMedia(initialMedia);
    setMediaList(initialMedia);
  }

  // Upload Media State (supports single or multiple images)
  const [uploadFiles, setUploadFiles] = useState<File[]>([]);
  const [uploadAltText, setUploadAltText] = useState("");
  const [uploadCaption, setUploadCaption] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [settingCoverId, setSettingCoverId] = useState<string | null>(null);

  // Markdown live preview mode
  const [mdPreview, setMdPreview] = useState(false);

  async function handleSaveProject(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setIsSaving(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      const fd = new FormData();
      fd.append("title", formData.title);
      fd.append("slug", formData.slug);
      fd.append("subtitle", formData.subtitle);
      fd.append("summary", formData.summary);
      fd.append("bodyMd", formData.bodyMd);
      fd.append("category", formData.category);
      fd.append("tags", formData.tags);
      fd.append("coverUrl", formData.coverUrl);
      fd.append("accent", formData.accent);
      fd.append("clientName", formData.clientName);
      fd.append("year", formData.year);
      fd.append("role", formData.role);
      fd.append("externalUrl", formData.externalUrl);
      fd.append("isPublished", String(formData.isPublished));
      fd.append("isFeatured", String(formData.isFeatured));

      const res = await updateProjectAction(project.id, fd);
      if (res.ok) {
        setSuccessMessage("Project saved successfully.");
        router.refresh();
      } else {
        setErrorMessage(res.error);
      }
    } catch {
      setErrorMessage("Network error saving project.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleTogglePublish() {
    const nextState = !formData.isPublished;
    setFormData((prev) => ({ ...prev, isPublished: nextState }));
    try {
      const res = await togglePublishProjectAction(project.id, nextState);
      if (!res.ok) {
        setErrorMessage(res.error);
        setFormData((prev) => ({ ...prev, isPublished: !nextState }));
      } else {
        setSuccessMessage(
          nextState ? "Project is now PUBLISHED." : "Project is now UNPUBLISHED."
        );
        router.refresh();
      }
    } catch {
      setErrorMessage("Failed to toggle publish status.");
      setFormData((prev) => ({ ...prev, isPublished: !nextState }));
    }
  }

  async function handleToggleFeatured(nextState?: boolean) {
    const targetState = typeof nextState === "boolean" ? nextState : !formData.isFeatured;
    setFormData((prev) => ({
      ...prev,
      isFeatured: targetState,
      isPublished: targetState ? true : prev.isPublished,
    }));
    setSuccessMessage(null);
    setErrorMessage(null);
    try {
      const res = await toggleFeaturedProjectAction(project.id, targetState);
      if (!res.ok) {
        setErrorMessage(res.error);
        setFormData((prev) => ({ ...prev, isFeatured: !targetState, isPublished: project.is_published }));
      } else {
        setSuccessMessage(
          targetState
            ? "Project is now PUBLISHED & FEATURED on the homepage hero strip and showcase."
            : "Project removed from homepage featured showcase."
        );
        router.refresh();
      }
    } catch {
      setErrorMessage("Failed to toggle featured status.");
      setFormData((prev) => ({ ...prev, isFeatured: !targetState, isPublished: project.is_published }));
    }
  }

  // Media Manager Actions
  async function handleUploadMedia(e: React.FormEvent) {
    e.preventDefault();
    if (uploadFiles.length === 0) return;

    setIsUploading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const fd = new FormData();
      fd.append("projectId", project.id);
      for (const file of uploadFiles) {
        fd.append("files", file);
      }
      if (uploadAltText.trim()) fd.append("altText", uploadAltText.trim());
      if (uploadCaption.trim()) fd.append("caption", uploadCaption.trim());

      const res = await uploadProjectMediaBatchAction(fd);
      if (res.ok) {
        setMediaList((prev) => [...prev, ...res.data]);
        if (!formData.coverUrl && res.data.length > 0 && res.data[0].public_url) {
          setFormData((prev) => ({ ...prev, coverUrl: res.data[0].public_url || "" }));
        }
        setUploadFiles([]);
        setUploadAltText("");
        setUploadCaption("");
        setSuccessMessage(
          res.data.length > 1
            ? `${res.data.length} images uploaded to gallery successfully.`
            : "Media uploaded to gallery successfully."
        );
        router.refresh();
      } else {
        setErrorMessage(res.error);
      }
    } catch {
      setErrorMessage("Failed to upload media files.");
    } finally {
      setIsUploading(false);
    }
  }

  async function handleSetAsCover(media: MediaRow) {
    if (!media.public_url) return;
    setSettingCoverId(media.id);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const res = await setProjectCoverFromMediaAction(project.id, media.public_url);
      if (res.ok) {
        setFormData((prev) => ({ ...prev, coverUrl: media.public_url || "" }));
        setSuccessMessage("Project cover image updated.");
        router.refresh();
      } else {
        setErrorMessage(res.error);
      }
    } catch {
      setErrorMessage("Failed to set cover image.");
    } finally {
      setSettingCoverId(null);
    }
  }

  async function handleUploadCover(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files || !e.target.files[0]) return;
    const file = e.target.files[0];
    setIsUploadingCover(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await uploadProjectCoverAction(project.id, fd);
      if (res.ok) {
        setFormData((prev) => ({ ...prev, coverUrl: res.data.cover_url || "" }));
        setSuccessMessage("Cover image uploaded and updated successfully.");
        router.refresh();
      } else {
        setErrorMessage(res.error);
      }
    } catch {
      setErrorMessage("Failed to upload cover image.");
    } finally {
      setIsUploadingCover(false);
      e.target.value = "";
    }
  }

  async function handleMediaMove(index: number, direction: "up" | "down") {
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= mediaList.length) return;

    const next = [...mediaList];
    const temp = next[index];
    next[index] = next[target];
    next[target] = temp;

    setMediaList(next);

    try {
      const ids = next.map((m) => m.id);
      const res = await reorderProjectMediaAction(project.id, ids);
      if (!res.ok) setErrorMessage(res.error);
    } catch {
      setErrorMessage("Failed to reorder media items.");
    }
  }

  async function handleDeleteMedia(media: MediaRow) {
    if (!window.confirm("Remove this image from project gallery?")) return;

    try {
      const res = await deleteProjectMediaAction(media.id, project.id, media.storage_path);
      if (res.ok) {
        setMediaList((prev) => prev.filter((m) => m.id !== media.id));
      } else {
        setErrorMessage(res.error);
      }
    } catch {
      setErrorMessage("Failed to delete media item.");
    }
  }

  async function handleUpdateMediaAlt(media: MediaRow, newAlt: string) {
    if (!newAlt.trim()) {
      setErrorMessage("Alt text cannot be empty.");
      return;
    }
    try {
      const res = await updateProjectMediaAction(media.id, project.id, newAlt, media.caption || undefined);
      if (res.ok) {
        setMediaList((prev) =>
          prev.map((m) => (m.id === media.id ? { ...m, alt_text: newAlt } : m))
        );
      } else {
        setErrorMessage(res.error);
      }
    } catch {
      setErrorMessage("Failed to update media alt text.");
    }
  }

  return (
    <div className="flex-1 overflow-y-auto bg-paper p-4 sm:p-8">
      {/* Top action bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b-3 border-ink pb-4">
        <div className="flex items-center gap-3">
          <Link
            href="/panel/portfolio"
            className="border-2 border-ink bg-paper px-2.5 py-1 font-mono text-xs font-bold text-ink uppercase shadow-[2px_2px_0_0_var(--color-ink)] hover:bg-acid active:translate-x-0.5 active:translate-y-0.5"
          >
            ← DIRECTORY
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-xl sm:text-2xl font-black uppercase text-ink tracking-tight">
                {formData.title || "UNTITLED PROJECT"}
              </h1>
              <Tag surface={formData.isPublished ? "acid" : "paper"} size="sm">
                {formData.isPublished ? "PUBLISHED" : "DRAFT"}
              </Tag>
            </div>
            <p className="font-mono text-xs text-muted">/{formData.slug}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleTogglePublish}
            className="font-mono text-xs font-bold"
          >
            {formData.isPublished ? "UNPUBLISH" : "PUBLISH NOW"}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleToggleFeatured()}
            className={`font-mono text-xs font-bold ${
              formData.isFeatured ? "bg-acid text-ink shadow-[2px_2px_0_0_var(--color-ink)]" : ""
            }`}
            title="Feature on homepage hero strip and commissions showcase"
          >
            {formData.isFeatured ? "★ FEATURED" : "☆ FEATURE"}
          </Button>

          <Link
            href={`/work/${formData.slug}?preview=true`}
            target="_blank"
            className="border-2 border-ink bg-paper-dark px-3 py-1.5 font-mono text-xs font-bold text-ink uppercase shadow-[2px_2px_0_0_var(--color-ink)] hover:bg-acid active:translate-x-0.5 active:translate-y-0.5"
          >
            PREVIEW ↗
          </Link>

          <Button
            type="button"
            variant="solid"
            size="sm"
            onClick={() => handleSaveProject()}
            disabled={isSaving}
            className="font-mono text-xs font-bold"
          >
            {isSaving ? "SAVING..." : "SAVE CHANGES"}
          </Button>
        </div>
      </div>

      {/* Alerts */}
      {errorMessage && (
        <div className="mb-4 border-3 border-ink bg-danger p-3 text-xs font-mono font-bold text-paper shadow-[3px_3px_0_0_var(--color-ink)] flex justify-between items-center">
          <span>⚠ {errorMessage}</span>
          <button onClick={() => setErrorMessage(null)} className="underline cursor-pointer min-h-[44px] inline-flex items-center px-2">
            DISMISS
          </button>
        </div>
      )}
      {successMessage && (
        <div className="mb-4 border-3 border-ink bg-aqua p-3 text-xs font-mono font-bold text-ink shadow-[3px_3px_0_0_var(--color-ink)] flex justify-between items-center">
          <span>✓ {successMessage}</span>
          <button onClick={() => setSuccessMessage(null)} className="underline cursor-pointer min-h-[44px] inline-flex items-center px-2">
            DISMISS
          </button>
        </div>
      )}

      {/* Tab navigation */}
      <div className="mb-6 flex flex-wrap border-b-3 border-ink gap-2 font-mono text-xs font-bold uppercase">
        <button
          type="button"
          onClick={() => setActiveTab("metadata")}
          className={`border-t-3 border-x-3 border-ink px-4 py-2 min-h-[44px] inline-flex items-center cursor-pointer ${
            activeTab === "metadata" ? "bg-paper -mb-[3px] z-10" : "bg-paper-dark text-muted"
          }`}
        >
          1. METADATA & ACCENTS
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("body")}
          className={`border-t-3 border-x-3 border-ink px-4 py-2 min-h-[44px] inline-flex items-center cursor-pointer ${
            activeTab === "body" ? "bg-paper -mb-[3px] z-10" : "bg-paper-dark text-muted"
          }`}
        >
          2. CASE STUDY (MARKDOWN)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("media")}
          className={`border-t-3 border-x-3 border-ink px-4 py-2 min-h-[44px] inline-flex items-center cursor-pointer ${
            activeTab === "media" ? "bg-paper -mb-[3px] z-10" : "bg-paper-dark text-muted"
          }`}
        >
          3. MEDIA & GALLERY ({mediaList.length})
        </button>
      </div>

      {/* ------------------------------------------------------------- TAB 1: METADATA */}
      {activeTab === "metadata" && (
        <form onSubmit={handleSaveProject} className="space-y-6 max-w-4xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="project-title" className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                PROJECT TITLE
              </label>
              <input
                id="project-title"
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2.5 font-sans text-sm text-ink focus:bg-paper"
              />
            </div>

            <div>
              <label htmlFor="project-slug" className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                SLUG (URL PATH)
              </label>
              <input
                id="project-slug"
                type="text"
                required
                value={formData.slug}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, ""),
                  })
                }
                className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2.5 font-mono text-sm text-ink focus:bg-paper"
              />
            </div>
          </div>

          <div>
            <label htmlFor="project-subtitle" className="block font-mono text-xs font-bold uppercase text-ink mb-1">
              SUBTITLE
            </label>
            <input
              id="project-subtitle"
              type="text"
              value={formData.subtitle}
              onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
              className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2.5 font-sans text-sm text-ink focus:bg-paper"
              placeholder="e.g. Next-Generation Decentralized Liquidity Protocol"
            />
          </div>

          <div>
            <label htmlFor="project-summary" className="block font-mono text-xs font-bold uppercase text-ink mb-1">
              SUMMARY OVERVIEW (CARDS & INDEX)
            </label>
            <textarea
              id="project-summary"
              rows={3}
              value={formData.summary}
              onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
              className="w-full border-2 border-ink bg-paper-dark p-2.5 font-sans text-sm text-ink focus:bg-paper"
              placeholder="Short punchy summary for the work grid..."
            />
          </div>

          {/* Accent Colour Picker (Limited to nine SurfaceKeys) */}
          <div>
            <span className="block font-mono text-xs font-bold uppercase text-ink mb-2">
              PROJECT ACCENT PALETTE (NINE CANONICAL SURFACES)
            </span>
            <div className="grid grid-cols-3 sm:grid-cols-9 gap-2">
              {PALETTE_KEYS.map((key) => {
                const surface = SURFACES[key];
                const isSelected = formData.accent === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFormData({ ...formData, accent: key })}
                    className={`flex flex-col items-center justify-center p-2.5 border-2 border-ink font-mono text-[10px] font-bold uppercase cursor-pointer transition-all ${
                      isSelected
                        ? "ring-3 ring-ink scale-105 shadow-[2px_2px_0_0_var(--color-ink)]"
                        : "opacity-80 hover:opacity-100"
                    }`}
                    style={{ backgroundColor: surface.bg, color: surface.fg }}
                  >
                    <span>{key}</span>
                    {isSelected && <span className="text-[12px] font-bold">●</span>}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="project-category" className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                CATEGORY
              </label>
              <select
                id="project-category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2.5 font-mono text-xs text-ink"
              >
                <option value="web">Web & Digital</option>
                <option value="identity">Brand Identity</option>
                <option value="motion">Motion & 3D</option>
                <option value="protocol">Protocol & DeFi</option>
              </select>
            </div>

            <div>
              <label htmlFor="project-year" className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                YEAR
              </label>
              <input
                id="project-year"
                type="number"
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2.5 font-mono text-xs text-ink"
              />
            </div>

            <div>
              <label htmlFor="project-role" className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                ROLE / SCOPE
              </label>
              <input
                id="project-role"
                type="text"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2.5 font-sans text-xs text-ink"
                placeholder="Design & Architecture"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="project-client-name" className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                CLIENT NAME
              </label>
              <input
                id="project-client-name"
                type="text"
                value={formData.clientName}
                onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2.5 font-sans text-sm text-ink"
              />
            </div>

            <div>
              <label htmlFor="project-external-url" className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                EXTERNAL LIVE LINK
              </label>
              <input
                id="project-external-url"
                type="url"
                value={formData.externalUrl}
                onChange={(e) => setFormData({ ...formData, externalUrl: e.target.value })}
                className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2.5 font-mono text-xs text-ink"
                placeholder="https://client-project.com"
              />
            </div>
          </div>

          <div>
            <label htmlFor="project-tags" className="block font-mono text-xs font-bold uppercase text-ink mb-1">
              TAGS (COMMA SEPARATED)
            </label>
            <input
              id="project-tags"
              type="text"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2.5 font-mono text-xs text-ink"
              placeholder="DeFi, WebGL, Next.js, Design System"
            />
          </div>

          <div className="space-y-3 border-2 border-ink bg-paper-dark p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="project-cover-url" className="block font-mono text-xs font-bold uppercase text-ink">
                COVER IMAGE
              </label>
              <label className="border-2 border-ink bg-paper px-3 py-1 font-mono text-xs font-bold text-ink uppercase shadow-[2px_2px_0_0_var(--color-ink)] hover:bg-acid active:translate-x-0.5 active:translate-y-0.5 cursor-pointer min-h-[36px] inline-flex items-center">
                {isUploadingCover ? "UPLOADING COVER..." : "↑ UPLOAD COVER FILE"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/jpg"
                  onChange={handleUploadCover}
                  disabled={isUploadingCover}
                  className="hidden"
                />
              </label>
            </div>

            {formData.coverUrl && (
              <div className="flex items-center gap-4">
                <div className="relative h-24 w-36 border-2 border-ink bg-paper overflow-hidden shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={formData.coverUrl}
                    alt={`${formData.title} cover`}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="font-mono text-xs text-muted">
                  <span className="text-ink font-bold block mb-1">ACTIVE COVER PREVIEW</span>
                  Shown on homepage hero strip, index archives, and case study header.
                </div>
              </div>
            )}

            <div>
              <label htmlFor="project-cover-url" className="block font-mono text-[10px] text-muted uppercase mb-1">
                COVER IMAGE URL (DIRECT CDN LINK OR PATH)
              </label>
              <input
                id="project-cover-url"
                type="text"
                value={formData.coverUrl}
                onChange={(e) => setFormData({ ...formData, coverUrl: e.target.value })}
                className="w-full min-h-[44px] border-2 border-ink bg-paper p-2.5 font-mono text-xs text-ink"
                placeholder="Storage public URL or /cover.jpg"
              />
            </div>
          </div>

          <div className="space-y-2 border-2 border-ink bg-paper-dark p-3">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="is-featured-checkbox"
                checked={formData.isFeatured}
                onChange={(e) => handleToggleFeatured(e.target.checked)}
                className="h-4 w-4 border-2 border-ink cursor-pointer"
              />
              <label
                htmlFor="is-featured-checkbox"
                className="font-mono text-xs font-bold uppercase text-ink cursor-pointer flex items-center gap-2"
              >
                <span>FEATURE ON HOMEPAGE HERO STRIP &amp; SHOWCASE (`is_featured = true`)</span>
                {formData.isFeatured && (
                  <span className="border border-ink bg-acid px-1.5 py-0.2 font-mono text-[9px] font-bold text-ink uppercase shadow-[1px_1px_0_0_var(--color-ink)]">
                    ★ ACTIVE
                  </span>
                )}
              </label>
            </div>
            {!formData.isPublished && (
              <p className="font-mono text-[11px] text-muted pl-7">
                ⚠ Notice: This project is currently a DRAFT. Publish it using the button above to make it visible to public visitors on the homepage hero strip and featured commissions.
              </p>
            )}
          </div>

          <Button type="submit" variant="solid" size="md" disabled={isSaving}>
            {isSaving ? "SAVING..." : "SAVE METADATA CHANGES →"}
          </Button>
        </form>
      )}

      {/* ------------------------------------------------------------- TAB 2: MARKDOWN BODY */}
      {activeTab === "body" && (
        <div className="space-y-4 max-w-5xl">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold uppercase text-muted">
              CASE STUDY MARKDOWN CONTENT (`body_md`)
            </span>
            <button
              type="button"
              onClick={() => setMdPreview(!mdPreview)}
              className="border-2 border-ink bg-paper px-3 py-2 min-h-[44px] inline-flex items-center font-mono text-xs font-bold text-ink uppercase shadow-[2px_2px_0_0_var(--color-ink)] hover:bg-acid cursor-pointer"
            >
              {mdPreview ? "EDIT MARKDOWN ✎" : "PREVIEW LIVE 👁"}
            </button>
          </div>

          {mdPreview ? (
            <div className="border-3 border-ink bg-paper p-6 shadow-[4px_4px_0_0_var(--color-ink)] min-h-[300px]">
              <div className="prose font-sans text-sm text-ink whitespace-pre-wrap leading-relaxed">
                {formData.bodyMd || "No content written yet."}
              </div>
            </div>
          ) : (
            <textarea
              id="project-body-md"
              aria-label="Case study markdown content"
              rows={16}
              value={formData.bodyMd}
              onChange={(e) => setFormData({ ...formData, bodyMd: e.target.value })}
              className="w-full border-3 border-ink bg-paper-dark p-4 font-mono text-xs text-ink leading-relaxed shadow-[4px_4px_0_0_var(--color-ink)] focus:bg-paper"
              placeholder="# Project Overview&#10;&#10;Explain the client challenge, architecture, and visual results..."
            />
          )}

          <Button
            type="button"
            variant="solid"
            size="md"
            onClick={() => handleSaveProject()}
            disabled={isSaving}
          >
            {isSaving ? "SAVING..." : "SAVE MARKDOWN BODY →"}
          </Button>
        </div>
      )}

      {/* ------------------------------------------------------------- TAB 3: MEDIA MANAGER */}
      {activeTab === "media" && (
        <div className="space-y-8 max-w-5xl">
          {/* Upload New Image Box */}
          <div className="border-3 border-ink bg-paper-dark p-5 shadow-[4px_4px_0_0_var(--color-ink)]">
            <h2 className="font-display text-lg font-bold uppercase text-ink tracking-tight mb-1">
              UPLOAD GALLERY MEDIA
            </h2>
            <p className="font-mono text-xs text-muted mb-4">
              Images are stored in public CDN storage. <strong>Alt text is required by law</strong> for all gallery imagery.
            </p>

            <form onSubmit={handleUploadMedia} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="media-upload-file" className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                    SELECT IMAGES (MULTIPLE ALLOWED, ≤ 10MB EACH)
                  </label>
                  <input
                    id="media-upload-file"
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/jpg"
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        const arr = Array.from(e.target.files);
                        setUploadFiles(arr);
                        if (!uploadAltText && arr.length === 1) {
                          const suggested = arr[0].name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ");
                          setUploadAltText(`${formData.title} - ${suggested}`);
                        }
                      } else {
                        setUploadFiles([]);
                      }
                    }}
                    className="w-full min-h-[44px] border-2 border-ink bg-paper p-2 font-mono text-xs text-ink file:mr-3 file:py-1 file:px-2.5 file:border-2 file:border-ink file:bg-paper-dark file:font-mono file:text-xs file:font-bold file:uppercase file:cursor-pointer hover:file:bg-acid"
                  />
                  {uploadFiles.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-xs">
                      <span className="border border-ink bg-acid px-1.5 py-0.5 font-bold text-ink">
                        {uploadFiles.length} {uploadFiles.length === 1 ? "FILE" : "FILES"} READY
                      </span>
                      <span className="text-muted">
                        Total: {(uploadFiles.reduce((acc, f) => acc + f.size, 0) / (1024 * 1024)).toFixed(2)} MB
                      </span>
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="media-upload-alt" className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                    ACCESSIBILITY ALT TEXT {uploadFiles.length > 1 ? "(OPTIONAL BASE)" : "(AUTO-GENERATED IF BLANK)"}
                  </label>
                  <input
                    id="media-upload-alt"
                    type="text"
                    placeholder={
                      uploadFiles.length > 1
                        ? "Shared description (auto-numbered, or leave blank to use filenames)..."
                        : "Describe image or leave blank to auto-generate from filename..."
                    }
                    value={uploadAltText}
                    onChange={(e) => setUploadAltText(e.target.value)}
                    className="w-full min-h-[44px] border-2 border-ink bg-paper p-2 font-sans text-xs text-ink"
                  />
                  <p className="mt-1 font-mono text-[10px] text-muted">
                    If left blank, an accessible description is automatically derived from the file name and project title.
                  </p>
                </div>
              </div>

              <div>
                <label htmlFor="media-upload-caption" className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                  OPTIONAL CAPTION (SHOWN IN LIGHTBOX)
                </label>
                <input
                  id="media-upload-caption"
                  type="text"
                  placeholder="e.g. Mobile responsive viewport showcasing high-density token palette"
                  value={uploadCaption}
                  onChange={(e) => setUploadCaption(e.target.value)}
                  className="w-full min-h-[44px] border-2 border-ink bg-paper p-2 font-sans text-xs text-ink"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="submit"
                  variant="solid"
                  size="sm"
                  disabled={isUploading || uploadFiles.length === 0}
                  className="font-mono text-xs font-bold"
                >
                  {isUploading
                    ? `UPLOADING ${uploadFiles.length} ${uploadFiles.length === 1 ? "IMAGE" : "IMAGES"} TO CDN...`
                    : `+ UPLOAD ${uploadFiles.length > 1 ? uploadFiles.length + " GALLERY ITEMS" : "GALLERY ITEM"}`}
                </Button>

                {uploadFiles.length > 0 && !isUploading && (
                  <button
                    type="button"
                    onClick={() => {
                      setUploadFiles([]);
                      const input = document.getElementById("media-upload-file") as HTMLInputElement | null;
                      if (input) input.value = "";
                    }}
                    className="font-mono text-xs text-muted hover:text-ink underline min-h-[44px] inline-flex items-center px-2 cursor-pointer"
                  >
                    CLEAR SELECTION
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Media Items List */}
          <div className="space-y-4">
            <h3 className="font-mono text-xs font-bold uppercase text-muted tracking-wider">
              GALLERY MEDIA ITEMS (DRAG / REORDER ORDERING)
            </h3>

            {mediaList.length === 0 ? (
              <div className="border-2 border-dashed border-ink p-8 text-center font-mono text-xs text-muted">
                No gallery media uploaded yet. Use the upload box above to add project imagery.
              </div>
            ) : (
              mediaList.map((media, index) => {
                const isCover = formData.coverUrl === media.public_url;

                return (
                  <div
                    key={media.id}
                    className="flex flex-wrap items-center justify-between gap-4 border-2 border-ink bg-paper p-3 shadow-[3px_3px_0_0_var(--color-ink)]"
                  >
                    <div className="flex items-center gap-3 min-w-[280px]">
                      {/* Reorder Up/Down */}
                      <div className="flex flex-col gap-1">
                        <button
                          type="button"
                          onClick={() => handleMediaMove(index, "up")}
                          disabled={index === 0}
                          className="border border-ink bg-paper min-h-[44px] min-w-[44px] flex items-center justify-center font-mono text-xs font-bold hover:bg-acid disabled:opacity-20 cursor-pointer"
                          title="Move Up"
                          aria-label={`Move media item ${index + 1} up`}
                        >
                          ▲
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMediaMove(index, "down")}
                          disabled={index === mediaList.length - 1}
                          className="border border-ink bg-paper min-h-[44px] min-w-[44px] flex items-center justify-center font-mono text-xs font-bold hover:bg-acid disabled:opacity-20 cursor-pointer"
                          title="Move Down"
                          aria-label={`Move media item ${index + 1} down`}
                        >
                          ▼
                        </button>
                      </div>

                      {/* Thumbnail preview */}
                      <div className="h-16 w-24 border-2 border-ink bg-paper-dark overflow-hidden shrink-0 relative">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={media.public_url || ""}
                          alt={media.alt_text || "Project Media"}
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.opacity = "0.3";
                          }}
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-ink truncate max-w-[240px]">
                            {media.caption || "Untitled Media"}
                          </span>
                          {isCover && (
                            <span className="border border-ink bg-acid px-1.5 py-0.2 font-mono text-[9px] font-bold text-ink uppercase shadow-[1px_1px_0_0_var(--color-ink)]">
                              ★ CURRENT COVER
                            </span>
                          )}
                        </div>
                        <div className="font-mono text-[10px] text-muted truncate max-w-[280px]">
                          ALT: &ldquo;{media.alt_text || "None"}&rdquo;
                        </div>
                        <div>
                          {!isCover && media.public_url && (
                            <button
                              type="button"
                              onClick={() => handleSetAsCover(media)}
                              disabled={settingCoverId === media.id}
                              className="border border-ink bg-paper-dark px-2 py-0.5 font-mono text-[10px] font-bold uppercase hover:bg-acid active:translate-x-0.5 active:translate-y-0.5 cursor-pointer min-h-[28px] inline-flex items-center"
                            >
                              {settingCoverId === media.id ? "SETTING COVER..." : "★ SET AS COVER"}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Alt text edit */}
                    <div className="flex items-center gap-2">
                      <input
                        id={`media-alt-${media.id}`}
                        aria-label={`Edit alt text for ${media.caption || "media item"}`}
                        type="text"
                        defaultValue={media.alt_text || ""}
                        onBlur={(e) => {
                          if (e.target.value !== media.alt_text) {
                            handleUpdateMediaAlt(media, e.target.value);
                          }
                        }}
                        className="border border-ink bg-paper-dark p-2 min-h-[44px] font-sans text-xs text-ink w-48"
                        title="Edit alt text"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteMedia(media)}
                        className="font-mono text-xs font-bold text-danger hover:bg-danger hover:text-paper min-h-[44px] min-w-[44px]"
                      >
                        REMOVE ✕
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
