"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { EditorialProjectView } from "@/lib/server/editorialProjects";
import { cleanProjectSummary, formatIndex } from "@/lib/editorial/format";
import { MediaPlate } from "./MediaPlate";
import { ProjectDot } from "./ProjectDot";

interface ProjectOverlayContextValue {
  openProject: (project: EditorialProjectView, trigger: HTMLElement) => void;
}

const ProjectOverlayContext = createContext<ProjectOverlayContextValue>({
  openProject: () => {},
});

export function useProjectOverlay() {
  return useContext(ProjectOverlayContext);
}

interface ProjectOverlayHostProps {
  /** Full archive (for Next-piece stepping), in archive order. */
  projects: EditorialProjectView[];
  children: ReactNode;
}

export function ProjectOverlayHost({ projects, children }: ProjectOverlayHostProps) {
  const [current, setCurrent] = useState<EditorialProjectView | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const pushedRef = useRef(false);
  const currentRef = useRef<EditorialProjectView | null>(null);
  useEffect(() => {
    currentRef.current = current;
  }, [current]);

  const restoreFocus = useCallback(() => {
    const trigger = triggerRef.current;
    if (trigger && document.contains(trigger)) {
      trigger.focus();
    }
  }, []);

  const closeDirect = useCallback(() => {
    setCurrent(null);
    pushedRef.current = false;
    restoreFocus();
  }, [restoreFocus]);

  // Back button closes the overlay (we pushed a history entry on open).
  useEffect(() => {
    const onPopState = () => {
      if (currentRef.current) closeDirect();
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [closeDirect]);

  const close = useCallback(() => {
    if (pushedRef.current) {
      window.history.back();
    } else {
      closeDirect();
    }
  }, [closeDirect]);

  const openProject = useCallback(
    (project: EditorialProjectView, trigger: HTMLElement) => {
      triggerRef.current = trigger;
      currentRef.current = project;
      setCurrent(project);
      const url = `/work/${project.slug}`;
      if (window.location.pathname !== url) {
        window.history.pushState({ edOverlay: project.slug }, "", url);
        pushedRef.current = true;
      }
    },
    [],
  );

  const openNext = useCallback(() => {
    const cur = currentRef.current;
    if (!cur || projects.length < 2) return;
    const idx = projects.findIndex((p) => p.slug === cur.slug);
    const next = projects[(idx + 1) % projects.length];
    setCurrent(next);
    window.history.replaceState({ edOverlay: next.slug }, "", `/work/${next.slug}`);
    panelRef.current?.focus();
  }, [projects]);

  // Scroll lock + keyboard trap while open.
  useEffect(() => {
    if (!current) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const closeBtn = panelRef.current?.querySelector<HTMLButtonElement>("[data-overlay-close]");
    closeBtn?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (e.key === "Tab" && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [current, close]);

  const discipline = current
    ? [current.category, ...current.tags.slice(0, 2)]
        .filter(Boolean)
        .join(" · ")
    : "";

  return (
    <ProjectOverlayContext.Provider value={{ openProject }}>
      {children}
      {current && (
        <div
          role="dialog"
          data-editorial-overlay
          aria-modal="true"
          aria-label={current.title}
          className="fixed inset-0 z-50 flex items-center justify-center sm:p-6"
        >
            <button
              type="button"
              aria-label="Close preview"
              tabIndex={-1}
              onClick={close}
              className="absolute inset-0 bg-ed-obsidian/80 backdrop-blur-md"
            />
            <div
              ref={panelRef}
              data-overlay-panel
              tabIndex={-1}
              className="relative grid max-h-[100svh] w-full max-w-5xl overflow-y-auto bg-ed-paper text-ed-ink shadow-ed-ambient outline-none sm:max-h-[90svh] lg:grid-cols-[58%_42%]"
            >
              <button
                type="button"
                data-overlay-close
                onClick={close}
                aria-label="Close preview"
                className="absolute right-3 top-3 z-10 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-ed-hairline-light bg-ed-paper text-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-cobalt"
              >
                ×
              </button>

              <div className="min-w-0 bg-ed-stone">
                <MediaPlate
                  src={current.coverUrl}
                  alt={current.coverAlt}
                  title={current.title}
                  meta={current.year ?? undefined}
                  width={current.coverWidth}
                  height={current.coverHeight}
                  slotAspect="4 / 3"
                  contained
                  eager
                  sizes="(max-width: 768px) 100vw, 58vw"
                />
              </div>

              <div className="flex min-w-0 flex-col p-6 sm:p-8">
                <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted">
                  <ProjectDot accent={current.accent} />
                  <span className="tabular-nums">
                    {formatIndex(current.index)} / {formatIndex(current.total)}
                  </span>
                  {current.year && <span className="tabular-nums">· {current.year}</span>}
                </p>
                <h3 className="mt-3 font-ed-serif text-4xl leading-tight">
                  {current.title}
                </h3>
                {cleanProjectSummary(current.summary, current.subtitle) && (
                  <p className="mt-3 leading-relaxed text-ed-ink-muted">
                    {cleanProjectSummary(current.summary, current.subtitle)}
                  </p>
                )}

                <dl className="mt-6 space-y-0 text-sm">
                  {current.clientName && (
                    <div className="flex items-baseline justify-between gap-4 border-t border-ed-hairline-light py-3">
                      <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted">Client</dt>
                      <dd className="font-medium">{current.clientName}</dd>
                    </div>
                  )}
                  {discipline && (
                    <div className="flex items-baseline justify-between gap-4 border-t border-ed-hairline-light py-3">
                      <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted">Discipline</dt>
                      <dd className="text-right font-medium">{discipline}</dd>
                    </div>
                  )}
                  {current.role && (
                    <div className="flex items-baseline justify-between gap-4 border-t border-b border-ed-hairline-light py-3">
                      <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted">Role</dt>
                      <dd className="text-right font-medium">{current.role}</dd>
                    </div>
                  )}
                </dl>

                <div className="mt-auto flex flex-wrap items-center gap-3 pt-8">
                  <a
                    href={`/work/${current.slug}`}
                    onClick={(event) => {
                      if (
                        event.metaKey ||
                        event.ctrlKey ||
                        event.shiftKey ||
                        event.altKey ||
                        event.button !== 0
                      ) {
                        return;
                      }
                      event.preventDefault();
                      window.location.replace(`/work/${current.slug}`);
                    }}
                    className="inline-flex min-h-[44px] items-center rounded-full bg-ed-obsidian px-6 text-sm font-medium text-ed-paper transition-colors hover:bg-ed-cobalt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-cobalt"
                  >
                    Read full case study →
                  </a>
                  <a
                    href={
                      `/contact?project=${encodeURIComponent(current.slug)}`
                    }
                    className="inline-flex min-h-[44px] items-center rounded-full border border-ed-hairline-light px-5 text-sm font-medium text-ed-ink transition-colors hover:bg-ed-stone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-cobalt"
                  >
                    Build similar ↗
                  </a>
                  {current.externalUrl && /^https?:\/\//i.test(current.externalUrl) && (
                    <a
                      href={current.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center rounded-full border border-ed-hairline-light px-5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-cobalt"
                    >
                      Live ↗
                    </a>
                  )}
                  {projects.length > 1 && (
                    <button
                      type="button"
                      onClick={openNext}
                      className="ml-auto inline-flex min-h-[44px] items-center font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted underline-offset-4 hover:text-ed-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-cobalt"
                    >
                      Next piece →
                    </button>
                  )}
                </div>
              </div>
            </div>
        </div>
      )}
    </ProjectOverlayContext.Provider>
  );
}
