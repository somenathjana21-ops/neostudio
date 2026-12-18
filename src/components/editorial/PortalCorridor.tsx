"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type Ref,
} from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import type { EditorialProjectView } from "@/lib/server/editorialProjects";
import { formatIndex } from "@/lib/editorial/format";
import { MediaPlate } from "./MediaPlate";
import { ProjectLinkCard } from "./ProjectLinkCard";

interface PortalCorridorProps {
  projects: EditorialProjectView[];
}

const BAY_SPACING = 280;
const MOUNT_RADIUS = 4;
const HEADER_CLEARANCE_PX = 16;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

interface CorridorPlateProps {
  project: EditorialProjectView;
  index: number;
  progress: MotionValue<number>;
  total: number;
  onFocusIndex: (index: number) => void;
  anchorRef: Ref<HTMLAnchorElement>;
}

function CorridorPlate({
  project,
  index,
  progress,
  total,
  onFocusIndex,
  anchorRef,
}: CorridorPlateProps) {
  const distance = useTransform(
    progress,
    (value) => value * (total - 1) - index,
  );
  const mediaOpacity = useTransform(distance, (value) => {
    if (value <= 0) return clamp(1 + value * 0.18, 0.28, 1);
    return clamp(1 - value * 0.72, 0, 1);
  });
  const plateTransform = useTransform(distance, (value) => {
    const side = index % 2 === 0 ? 1 : -1;
    const x =
      value <= 0
        ? side * Math.min(Math.abs(value) * 8, 28)
        : side * Math.min(value * 18, 42);
    const y =
      HEADER_CLEARANCE_PX +
      (value <= 0
        ? side * Math.min(Math.abs(value) * 2, 6)
        : -side * Math.min(value * 4, 10));
    const z = value * BAY_SPACING;
    const scale =
      value === 0
        ? 1
        : value < 0
          ? Math.max(0.58, 1 + value * 0.08)
          : Math.max(0.72, 1 - value * 0.24);
    return `translate3d(${x}vw, ${y}vh, ${z}px) translate(-50%, -50%) scale(${scale})`;
  });

  const cap = project.coverWidth && project.coverWidth < 600 ? 560 : 820;

  return (
    <motion.div
      className="absolute left-1/2 top-[39%]"
      style={{
        width: `min(62vw, ${cap}px)`,
        transform: plateTransform,
      }}
    >
      <ProjectLinkCard
        project={project}
        anchorRef={anchorRef}
        onFocus={() => onFocusIndex(index)}
        className="group block rounded-sm shadow-ed-ambient focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--work-focus)]"
      >
        <motion.div style={{ opacity: mediaOpacity }}>
          <MediaPlate
            src={project.coverUrl}
            alt={project.coverAlt}
            title={project.title}
            meta={project.year ?? undefined}
            width={project.coverWidth}
            height={project.coverHeight}
            slotAspect="4 / 3"
            contained
            surface="work"
            sizes="(max-width: 767px) 92vw, 62vw"
          />
        </motion.div>
        <span className="ed-hover-open pointer-events-none absolute bottom-3 right-3 inline-flex min-h-[44px] items-center rounded-full bg-[var(--work-surface)] px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--work-fg)] shadow-ed-ambient">
          • Open {project.title}
        </span>
      </ProjectLinkCard>
    </motion.div>
  );
}

export function PortalCorridor({ projects }: PortalCorridorProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const plateRefs = useRef(new Map<number, HTMLAnchorElement>());
  const tickRefs = useRef(new Map<number, HTMLButtonElement>());
  const activeIndexRef = useRef(0);
  const keyboardTargetRef = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const reduced = useReducedMotion();
  const total = projects.length;

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });
  const sceneDrift = useTransform(
    scrollYProgress,
    [0, 1],
    ["-3vw", "3vw"],
  );
  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = clamp(Math.round(value * (total - 1)), 0, total - 1);
    if (keyboardTargetRef.current === next) {
      keyboardTargetRef.current = null;
    }
    if (activeIndexRef.current === next) return;
    activeIndexRef.current = next;
    setActiveIndex(next);
  });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const project = projects[activeIndex];
      if (project) {
        setAnnouncement(
          `${project.title}, project ${project.index} of ${project.total}`,
        );
      }
    }, 180);
    return () => window.clearTimeout(timer);
  }, [activeIndex, projects]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const clearKeyboardTarget = () => {
      keyboardTargetRef.current = null;
    };
    track.addEventListener("wheel", clearKeyboardTarget, { passive: true });
    track.addEventListener("touchstart", clearKeyboardTarget, { passive: true });
    return () => {
      track.removeEventListener("wheel", clearKeyboardTarget);
      track.removeEventListener("touchstart", clearKeyboardTarget);
    };
  }, []);

  const visibleProjects = useMemo(
    () =>
      projects
        .map((project, index) => ({ project, index }))
        .filter(
          ({ index }) => Math.abs(index - activeIndex) <= MOUNT_RADIUS,
        ),
    [activeIndex, projects],
  );

  const scrollToIndex = useCallback(
    (index: number, focus = false) => {
      const track = trackRef.current;
      if (!track || total <= 1) return;
      const trackTop = window.scrollY + track.getBoundingClientRect().top;
      const scrollRange = Math.max(1, track.offsetHeight - window.innerHeight);
      const target = trackTop + (index / (total - 1)) * scrollRange;
      window.scrollTo({
        top: target,
        behavior: reduced ? "auto" : "smooth",
      });

      if (focus) {
        keyboardTargetRef.current = index;
        window.setTimeout(() => {
          const target =
            plateRefs.current.get(index) ?? tickRefs.current.get(index);
          target?.focus({ preventScroll: true });
        }, reduced ? 0 : 360);
      }
    },
    [reduced, total],
  );

  const focusIndex = useCallback(
    (index: number) => {
      scrollToIndex(index, false);
    },
    [scrollToIndex],
  );

  const onKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      const currentTarget = keyboardTargetRef.current ?? activeIndexRef.current;
      let next: number | null = null;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        next = Math.min(total - 1, currentTarget + 1);
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        next = Math.max(0, currentTarget - 1);
      } else if (event.key === "Home") {
        next = 0;
      } else if (event.key === "End") {
        next = total - 1;
      }

      if (next === null) return;
      event.preventDefault();
      scrollToIndex(next, true);
    },
    [scrollToIndex, total],
  );

  const current = projects[activeIndex];

  return (
    <div
      ref={trackRef}
      className="ed-work-corridor relative"
      style={{ height: `${total * 90}vh` }}
    >
      <div
        className="sticky top-0 h-[100svh] min-h-[620px] overflow-clip"
        onKeyDown={onKeyDown}
        data-corridor-stage
        role="region"
        aria-label="Project corridor"
      >
        <div className="absolute inset-0 ed-work-perspective">
          <motion.div
            className="absolute inset-0"
            style={{ x: sceneDrift, transformStyle: "preserve-3d" }}
          >
            {Array.from({ length: 7 }, (_, index) => {
              const depth = index + 0.5;
              const width = 68 + index * 6;
              const height = 72 + index * 5;
              return (
                <div
                  key={depth}
                  aria-hidden="true"
                  className="absolute left-1/2 top-1/2 border border-[var(--work-frame)]"
                  style={{
                    width: `${width}vw`,
                    height: `${height}vh`,
                    transform: `translate3d(-50%, -50%, ${-depth * BAY_SPACING}px)`,
                    opacity: 1 - index * 0.08,
                  }}
                />
              );
            })}

            {visibleProjects.map(({ project, index }) => (
              <CorridorPlate
                key={project.id}
                project={project}
                index={index}
                progress={scrollYProgress}
                total={total}
                onFocusIndex={focusIndex}
                anchorRef={(node) => {
                  if (node) plateRefs.current.set(index, node);
                  else plateRefs.current.delete(index);
                }}
              />
            ))}
          </motion.div>
        </div>

        <div className="absolute inset-x-0 bottom-0 z-30 flex items-end justify-between gap-4 p-4 sm:p-6">
          <div className="max-w-[min(560px,68vw)] bg-[var(--work-surface)] p-5 text-[var(--work-fg)] shadow-ed-ambient sm:p-7">
            <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--work-muted)]">
              <span className="tabular-nums">
                {current ? formatIndex(current.index) : "--"} / {formatIndex(current?.total ?? total)}
              </span>
              {current?.year && <span className="tabular-nums">· {current.year}</span>}
              <span className="hidden sm:inline">· Scroll to travel</span>
            </div>
            <h2 className="mt-2 max-w-[12ch] font-body text-[clamp(2.25rem,5.2vw,5rem)] font-medium leading-[0.94] tracking-[-0.04em]">
              {current?.title}
            </h2>
            <div className="mt-5 flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  scrollToIndex(
                    Math.max(0, (keyboardTargetRef.current ?? activeIndexRef.current) - 1),
                    true,
                  )
                }
                disabled={activeIndex === 0}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[var(--work-frame)] text-[var(--work-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--work-focus)] disabled:opacity-35"
                aria-label="Previous project"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() =>
                  scrollToIndex(
                    Math.min(
                      total - 1,
                      (keyboardTargetRef.current ?? activeIndexRef.current) + 1,
                    ),
                    true,
                  )
                }
                disabled={activeIndex === total - 1}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[var(--work-frame)] text-[var(--work-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--work-focus)] disabled:opacity-35"
                aria-label="Next project"
              >
                →
              </button>
            </div>
          </div>

          <nav
            aria-label="Project positions"
            className="flex shrink-0 flex-col items-end gap-1"
          >
            {projects.map((project, index) => (
              <button
                key={project.id}
                ref={(node) => {
                  if (node) tickRefs.current.set(index, node);
                  else tickRefs.current.delete(index);
                }}
                type="button"
                onClick={() => scrollToIndex(index, true)}
                onFocus={() => focusIndex(index)}
                aria-label={`Go to project ${project.index}: ${project.title}`}
                aria-current={index === activeIndex ? "true" : undefined}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-end rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--work-focus)]"
              >
                <span
                  aria-hidden="true"
                  className={`block h-px w-8 origin-right transition-transform ${
                    index === activeIndex
                      ? "scale-x-100 bg-[var(--work-focus)]"
                      : "scale-x-50 bg-[var(--work-muted)]"
                  }`}
                />
              </button>
            ))}
          </nav>
        </div>

        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement}
        </p>
      </div>
    </div>
  );
}
