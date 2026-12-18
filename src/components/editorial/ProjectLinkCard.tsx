"use client";

import type { MouseEvent, ReactNode, Ref } from "react";
import Link from "next/link";
import type { EditorialProjectView } from "@/lib/server/editorialProjects";
import { useProjectOverlay } from "./ProjectOverlayHost";

interface ProjectLinkCardProps {
  project: EditorialProjectView;
  className?: string;
  children: ReactNode;
  anchorRef?: Ref<HTMLAnchorElement>;
  onFocus?: () => void;
}

/**
 * Real <a href="/work/[slug]"> whose plain left-click opens the
 * ProjectOverlay (inside a ProjectOverlayHost). Modified clicks
 * (Cmd/Ctrl/Shift/middle) keep default behaviour → full case-study page.
 * Outside a host it degrades to a plain link.
 */
export function ProjectLinkCard({
  project,
  className,
  children,
  anchorRef,
  onFocus,
}: ProjectLinkCardProps) {
  const { openProject } = useProjectOverlay();

  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    openProject(project, e.currentTarget);
  }

  return (
    <Link
      ref={anchorRef}
      href={`/work/${project.slug}`}
      onClick={handleClick}
      onFocus={onFocus}
      className={className}
    >
      {children}
    </Link>
  );
}
