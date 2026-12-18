"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type Ref,
} from "react";
import Link from "next/link";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Moon, Sun } from "lucide-react";
import type { EditorialProjectView } from "@/lib/server/editorialProjects";
import { formatIndex } from "@/lib/editorial/format";
import { MediaPlate } from "./MediaPlate";
import { ProjectDot } from "./ProjectDot";
import { ProjectLinkCard } from "./ProjectLinkCard";
import { useProjectOverlay } from "./ProjectOverlayHost";

export type SpatialPolarity = "dark" | "light";

interface HomeSpatialGalleryProps {
  projects: EditorialProjectView[];
}

const BAY_DEPTH = 780;
const MOUNT_RADIUS = 4;
const CHAMBER_HALF_W = 680;
const CHAMBER_HALF_H = 380;
const CHAMBER_LENGTH = 3400;
const CHAMBER_NEAR_Z = 180;
const RIB_COUNT = 11;
const RIB_SPAN = 3300;
const RIB_SPACING = RIB_SPAN / RIB_COUNT;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}

interface CorridorRibProps {
  index: number;
  progress: MotionValue<number>;
  travelDistance: number;
}

/**
 * Repeating rectangular architectural frame scrolling continuously toward the
 * viewer along +Z inside the preserve-3d chamber (compositor-only).
 */
function CorridorRib({ index, progress, travelDistance }: CorridorRibProps) {
  const transform = useTransform(progress, (v) => {
    const raw = index * RIB_SPACING - v * travelDistance;
    const z = -(RIB_SPAN - mod(raw, RIB_SPAN)) + 160;
    return `translate3d(-50%, -50%, ${z.toFixed(1)}px)`;
  });

  const opacity = useTransform(progress, (v) => {
    const raw = index * RIB_SPACING - v * travelDistance;
    const z = -(RIB_SPAN - mod(raw, RIB_SPAN)) + 160;
    // Fade gently into the vanishing fog at the far end and right past the camera
    const farFade = clamp((z + RIB_SPAN - 120) / 1100, 0, 1);
    const nearFade = clamp((240 - z) / 220, 0, 1);
    return Math.min(farFade, nearFade);
  });

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-1/2 border border-[var(--spatial-grid-strong)]"
      style={{
        width: `${CHAMBER_HALF_W * 2}px`,
        height: `${CHAMBER_HALF_H * 2}px`,
        transform,
        opacity,
      }}
    />
  );
}

interface GalleryPlateProps {
  project: EditorialProjectView;
  index: number;
  total: number;
  progress: MotionValue<number>;
  polarity: SpatialPolarity;
  onFocusIndex: (index: number) => void;
  anchorRef: Ref<HTMLAnchorElement>;
}

/**
 * One project artwork mounted in the 3-D corridor.
 * - Upcoming bays (`distance < 0`) hang along alternating left/right angled
 *   gallery walls deep down the chamber.
 * - At the active stop (`distance === 0`) the plate peels forward into a crisp,
 *   unobstructed front-facing viewing plane shifted slightly right of the HUD.
 * - Passed bays (`distance > 0`) glide cleanly off to their side wall and fade
 *   before reaching the camera so they never smear across the next artwork.
 */
function GalleryPlate({
  project,
  index,
  total,
  progress,
  polarity,
  onFocusIndex,
  anchorRef,
}: GalleryPlateProps) {
  const side = index % 2 === 0 ? 1 : -1;
  const distance = useTransform(
    progress,
    (value) => value * (total - 1) - index,
  );

  const transform = useTransform(distance, (d) => {
    let xPx: number;
    let yPx: number;
    let zPx: number;
    let rotY: number;
    let scale: number;

    if (d <= 0) {
      // Upcoming plate approaching from deep inside the corridor
      const abs = Math.abs(d);
      const t = clamp(abs, 0, 1.4);
      const eased = Math.min(1, t);
      // Slight right/up rest offset keeps the bottom-left HUD clear of the plate
      xPx = 92 + side * Math.pow(eased, 1.15) * 355 + side * Math.max(0, abs - 1) * 40;
      yPx = -42 + (side > 0 ? -10 : 12) * eased;
      zPx = -150 + d * BAY_DEPTH;
      rotY = -side * eased * 32;
      scale = clamp(1 - abs * 0.14, 0.56, 1);
    } else {
      // Passed plate exiting smoothly out to its wall past the camera
      const t = clamp(d, 0, 1);
      xPx = 92 + side * Math.pow(t, 0.85) * 610;
      yPx = -42 - t * 22;
      zPx = -150 + d * 640;
      rotY = -side * t * 38;
      scale = 1 + t * 0.14;
    }

    return `translate(-50%, -50%) translate3d(${xPx.toFixed(1)}px, ${yPx.toFixed(1)}px, ${zPx.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
  });

  const opacity = useTransform(distance, (d) => {
    if (d <= 0) return clamp(1 + d * 0.2, 0.34, 1);
    return clamp(1 - d * 2.1, 0, 1);
  });

  const pointerEvents = useTransform(distance, (d) =>
    d > 0.42 || d < -2.2 ? "none" : "auto",
  );

  // Cap plate width at 560px so 450px covers never upscale beyond ~1.3× (Phase 0 rule).
  const maxWidth = project.coverWidth && project.coverWidth < 600 ? 520 : 560;

  return (
    <motion.div
      className="absolute left-1/2 top-1/2"
      style={{
        width: `min(44vw, ${maxWidth}px)`,
        transform,
        opacity,
        pointerEvents,
        zIndex: total - index,
      }}
    >
      <ProjectLinkCard
        project={project}
        anchorRef={anchorRef}
        onFocus={() => onFocusIndex(index)}
        className="group block overflow-hidden border border-[var(--spatial-grid-strong)] bg-[var(--spatial-surface)] shadow-ed-ambient focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--spatial-focus)]"
      >
        <div className="relative">
          <MediaPlate
            src={project.coverUrl}
            alt={project.coverAlt}
            title={project.title}
            meta={project.year ?? undefined}
            width={project.coverWidth}
            height={project.coverHeight}
            slotAspect="4 / 3"
            contained
            dark={polarity === "dark"}
            sizes="(max-width: 1024px) 48vw, 560px"
          />
          <span className="ed-hover-open pointer-events-none absolute bottom-3 right-3 inline-flex min-h-[44px] items-center rounded-full bg-[var(--spatial-surface)] px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--spatial-fg)] border border-[var(--spatial-grid-strong)] shadow-ed-ambient">
            • Open {project.title}
          </span>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-[var(--spatial-grid)] px-4 py-2.5 text-[var(--spatial-fg)]">
          <span className="flex min-w-0 items-center gap-2">
            <ProjectDot accent={project.accent} />
            <span className="truncate font-mono text-[10px] uppercase tracking-[0.14em]">
              {project.title}
            </span>
          </span>
          <span className="shrink-0 font-mono text-[10px] tabular-nums text-[var(--spatial-muted)]">
            {formatIndex(project.index)} / {formatIndex(project.total)}
          </span>
        </div>
      </ProjectLinkCard>
    </motion.div>
  );
}

/**
 * Full-viewport 3-D Spatial Gallery Chamber embedded directly on the homepage.
 * Built strictly with CSS 3-D transforms (`preserve-3d`) and framer-motion
 * MotionValues (zero WebGL / zero extra dependencies). Mobile and
 * reduced-motion users receive a crisp, flat architectural fallback grid.
 */
export function HomeSpatialGallery({ projects }: HomeSpatialGalleryProps) {
  const { openProject } = useProjectOverlay();
  const trackRef = useRef<HTMLDivElement>(null);
  const plateRefs = useRef(new Map<number, HTMLAnchorElement>());
  const tickRefs = useRef(new Map<number, HTMLButtonElement>());
  const previewBtnRef = useRef<HTMLButtonElement>(null);
  const activeIndexRef = useRef(0);
  const keyboardTargetRef = useRef<number | null>(null);

  const [polarity, setPolarity] = useState<SpatialPolarity>("dark");
  const [activeIndex, setActiveIndex] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const reduced = useReducedMotion();
  const total = projects.length;

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  // Subtle pointer-driven camera sway (pointer: fine only, compositor-only).
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 24, mass: 0.5 });
  const smoothY = useSpring(pointerY, { stiffness: 120, damping: 24, mass: 0.5 });
  const sceneRotateY = useTransform(smoothX, [-1, 1], [-2.4, 2.4]);
  const sceneRotateX = useTransform(smoothY, [-1, 1], [1.6, -1.6]);

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (reduced || event.pointerType !== "mouse") return;
      const rect = event.currentTarget.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = ((event.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      pointerX.set(clamp(nx, -1, 1));
      pointerY.set(clamp(ny, -1, 1));
    },
    [pointerX, pointerY, reduced],
  );

  const handlePointerLeave = useCallback(() => {
    pointerX.set(0);
    pointerY.set(0);
  }, [pointerX, pointerY]);

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    if (total <= 1) return;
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
        .filter(({ index }) => Math.abs(index - activeIndex) <= MOUNT_RADIUS),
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
          const el = plateRefs.current.get(index) ?? tickRefs.current.get(index);
          el?.focus({ preventScroll: true });
        }, reduced ? 0 : 340);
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

  if (total === 0) return null;

  const current = projects[activeIndex] ?? projects[0];
  const travelDistance = Math.max(1, total - 1) * BAY_DEPTH;
  const chamberCenterZ = CHAMBER_NEAR_Z - CHAMBER_LENGTH / 2;
  const wallFarZ = CHAMBER_NEAR_Z - CHAMBER_LENGTH;
  const togglePolarity = () =>
    setPolarity((prev) => (prev === "dark" ? "light" : "dark"));

  const canRunCorridor = total >= 3;

  return (
    <section
      id="spatial-gallery"
      data-spatial-polarity={polarity}
      aria-label="Interactive 3D gallery"
      className={`bg-[var(--spatial-bg)] text-[var(--spatial-fg)] ${
        polarity === "dark" ? "ed-focus-dark" : ""
      }`}
    >
      {/* Desktop scroll-driven 3-D architectural corridor */}
      {canRunCorridor && (
        <div
          ref={trackRef}
          className="ed-spatial-track relative border-y border-[var(--spatial-grid)]"
          style={{ height: `${total * 92}vh` }}
        >
          <div
            className="sticky top-16 h-[calc(100svh-4rem)] min-h-[560px] overflow-clip"
            onKeyDown={onKeyDown}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            role="region"
            aria-label="3D corridor walkthrough"
          >
            {/* 3-D perspective chamber */}
            <div className="ed-spatial-perspective absolute inset-0">
              <motion.div
                className="absolute inset-0"
                style={{
                  transformStyle: "preserve-3d",
                  rotateX: sceneRotateX,
                  rotateY: sceneRotateY,
                }}
              >
                {/* Left wireframe wall */}
                <div
                  aria-hidden="true"
                  className="ed-spatial-grid-wall-left pointer-events-none absolute left-1/2 top-1/2"
                  style={{
                    width: `${CHAMBER_LENGTH}px`,
                    height: `${CHAMBER_HALF_H * 2}px`,
                    transform: `translate(-50%, -50%) translate3d(${-CHAMBER_HALF_W}px, 0px, ${chamberCenterZ}px) rotateY(90deg)`,
                  }}
                />
                {/* Right wireframe wall */}
                <div
                  aria-hidden="true"
                  className="ed-spatial-grid-wall-right pointer-events-none absolute left-1/2 top-1/2"
                  style={{
                    width: `${CHAMBER_LENGTH}px`,
                    height: `${CHAMBER_HALF_H * 2}px`,
                    transform: `translate(-50%, -50%) translate3d(${CHAMBER_HALF_W}px, 0px, ${chamberCenterZ}px) rotateY(-90deg)`,
                  }}
                />
                {/* Floor wireframe plane */}
                <div
                  aria-hidden="true"
                  className="ed-spatial-grid-floor pointer-events-none absolute left-1/2 top-1/2"
                  style={{
                    width: `${CHAMBER_HALF_W * 2}px`,
                    height: `${CHAMBER_LENGTH}px`,
                    transform: `translate(-50%, -50%) translate3d(0px, ${CHAMBER_HALF_H}px, ${chamberCenterZ}px) rotateX(90deg)`,
                  }}
                />
                {/* Ceiling wireframe plane */}
                <div
                  aria-hidden="true"
                  className="ed-spatial-grid-ceiling pointer-events-none absolute left-1/2 top-1/2"
                  style={{
                    width: `${CHAMBER_HALF_W * 2}px`,
                    height: `${CHAMBER_LENGTH}px`,
                    transform: `translate(-50%, -50%) translate3d(0px, ${-CHAMBER_HALF_H}px, ${chamberCenterZ}px) rotateX(-90deg)`,
                  }}
                />
                {/* Far vanishing back wall */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 bg-[var(--spatial-bg)]"
                  style={{
                    width: `${CHAMBER_HALF_W * 2 + 40}px`,
                    height: `${CHAMBER_HALF_H * 2 + 40}px`,
                    transform: `translate(-50%, -50%) translate3d(0px, 0px, ${wallFarZ}px)`,
                  }}
                />

                {/* Moving portal ribs conveying continuous depth travel */}
                {Array.from({ length: RIB_COUNT }, (_, idx) => (
                  <CorridorRib
                    key={idx}
                    index={idx}
                    progress={scrollYProgress}
                    travelDistance={travelDistance}
                  />
                ))}

                {/* Project artworks suspended in the chamber */}
                {visibleProjects.map(({ project, index }) => (
                  <GalleryPlate
                    key={project.id}
                    project={project}
                    index={index}
                    total={total}
                    progress={scrollYProgress}
                    polarity={polarity}
                    onFocusIndex={focusIndex}
                    anchorRef={(node) => {
                      if (node) plateRefs.current.set(index, node);
                      else plateRefs.current.delete(index);
                    }}
                  />
                ))}
              </motion.div>
            </div>

            {/* Subtle edge-only vignette (center artworks stay 100% unobstructed) */}
            <div aria-hidden="true" className="ed-spatial-vignette pointer-events-none absolute inset-0 opacity-60" />

            {/* Top HUD strip */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-4 px-5 py-5 sm:px-8">
              <div className="pointer-events-auto flex items-center gap-3 border border-[var(--spatial-grid-strong)] bg-[var(--spatial-surface)] px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--spatial-muted)]">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--spatial-focus)]"
                />
                <span className="text-[var(--spatial-fg)]">3D View</span>
                <span aria-hidden="true">·</span>
                <span className="hidden sm:inline">Scroll to walk the archive</span>
              </div>

              <div className="pointer-events-auto flex items-center gap-2">
                <Link
                  href="/work"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--spatial-grid-strong)] bg-[var(--spatial-surface)] px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--spatial-fg)] transition-colors hover:border-[var(--spatial-focus)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--spatial-focus)]"
                >
                  Full archive
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={togglePolarity}
                  aria-label={
                    polarity === "dark"
                      ? "Switch 3D gallery to light mode"
                      : "Switch 3D gallery to dark mode"
                  }
                  aria-pressed={polarity === "light"}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[var(--spatial-grid-strong)] bg-[var(--spatial-surface)] text-[var(--spatial-fg)] transition-colors hover:border-[var(--spatial-focus)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--spatial-focus)]"
                >
                  {polarity === "dark" ? (
                    <Sun className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Moon className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {/* Bottom HUD: solid-scrim active project readout + right-edge tick rail */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex items-end justify-between gap-4 px-5 pb-5 sm:px-8 sm:pb-7">
              <div className="pointer-events-auto w-full max-w-[min(460px,56vw)] border border-[var(--spatial-grid-strong)] bg-[var(--spatial-surface)] p-5 text-[var(--spatial-fg)] shadow-ed-ambient sm:p-6">
                <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--spatial-muted)]">
                  <ProjectDot accent={current.accent} />
                  <span className="tabular-nums text-[var(--spatial-fg)]">
                    {formatIndex(current.index)} / {formatIndex(current.total)}
                  </span>
                  {current.year && <span className="tabular-nums">· {current.year}</span>}
                </div>

                <h2 className="mt-2 font-body text-[clamp(1.75rem,3.4vw,3rem)] font-medium leading-[0.96] tracking-[-0.035em]">
                  {current.title}
                </h2>

                {(current.category || current.clientName) && (
                  <p className="mt-2 truncate font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--spatial-muted)]">
                    {[current.category, current.clientName].filter(Boolean).join(" · ")}
                  </p>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      scrollToIndex(
                        Math.max(0, (keyboardTargetRef.current ?? activeIndexRef.current) - 1),
                        true,
                      )
                    }
                    disabled={activeIndex === 0}
                    aria-label="Previous project"
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[var(--spatial-grid-strong)] text-[var(--spatial-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--spatial-focus)] disabled:opacity-35"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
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
                    aria-label="Next project"
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[var(--spatial-grid-strong)] text-[var(--spatial-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--spatial-focus)] disabled:opacity-35"
                  >
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    ref={previewBtnRef}
                    type="button"
                    onClick={() => {
                      if (previewBtnRef.current) {
                        openProject(current, previewBtnRef.current);
                      }
                    }}
                    className="ml-auto inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--spatial-chip-bg)] px-5 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--spatial-chip-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--spatial-focus)]"
                  >
                    Open preview
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Right-edge architectural tick rail */}
              <nav
                aria-label="3D gallery stops"
                className="pointer-events-auto flex shrink-0 flex-col items-end gap-0.5"
              >
                {projects.map((project, index) => {
                  const isActive = index === activeIndex;
                  return (
                    <button
                      key={project.id}
                      ref={(node) => {
                        if (node) tickRefs.current.set(index, node);
                        else tickRefs.current.delete(index);
                      }}
                      type="button"
                      onClick={() => scrollToIndex(index, true)}
                      onFocus={() => focusIndex(index)}
                      aria-label={`Jump to project ${project.index}: ${project.title}`}
                      aria-current={isActive ? "true" : undefined}
                      className="group inline-flex min-h-[44px] min-w-[44px] items-center justify-end gap-3 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--spatial-focus)]"
                    >
                      <span
                        className={`hidden font-mono text-[10px] uppercase tracking-[0.14em] lg:inline ${
                          isActive
                            ? "text-[var(--spatial-fg)]"
                            : "text-[var(--spatial-muted)] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                        }`}
                      >
                        {project.title}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`block h-px w-8 origin-right transition-transform ${
                          isActive
                            ? "scale-x-100 bg-[var(--spatial-focus)]"
                            : "scale-x-50 bg-[var(--spatial-muted)]"
                        }`}
                      />
                    </button>
                  );
                })}
              </nav>
            </div>

            <p className="sr-only" aria-live="polite" aria-atomic="true">
              {announcement}
            </p>
          </div>
        </div>
      )}

      {/* Mobile, reduced-motion, or small-archive (<3 projects) static editorial gallery */}
      <div
        className={`${
          canRunCorridor ? "ed-spatial-fallback" : "block"
        } border-y border-[var(--spatial-grid)] px-4 py-16 sm:px-8 sm:py-24`}
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--spatial-muted)]">
                Archive gallery · {formatIndex(total)} projects
              </p>
              <h2 className="mt-2 font-ed-serif text-[clamp(2rem,4vw,3.25rem)] leading-[1.02]">
                Step through the work.
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={togglePolarity}
                aria-label={
                  polarity === "dark"
                    ? "Switch gallery to light mode"
                    : "Switch gallery to dark mode"
                }
                aria-pressed={polarity === "light"}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[var(--spatial-grid-strong)] bg-[var(--spatial-surface)] text-[var(--spatial-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--spatial-focus)]"
              >
                {polarity === "dark" ? (
                  <Sun className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
              <Link
                href="/work"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--spatial-grid-strong)] bg-[var(--spatial-surface)] px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--spatial-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--spatial-focus)]"
              >
                Full 3D archive
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectLinkCard
                key={project.id}
                project={project}
                className="group block border border-[var(--spatial-grid-strong)] bg-[var(--spatial-surface)] text-[var(--spatial-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--spatial-focus)]"
              >
                <MediaPlate
                  src={project.coverUrl}
                  alt={project.coverAlt}
                  title={project.title}
                  meta={project.year ?? undefined}
                  width={project.coverWidth}
                  height={project.coverHeight}
                  slotAspect="4 / 3"
                  contained
                  dark={polarity === "dark"}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
                <div className="border-t border-[var(--spatial-grid)] p-4">
                  <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--spatial-muted)]">
                    <ProjectDot accent={project.accent} />
                    <span className="tabular-nums">
                      {formatIndex(project.index)} / {formatIndex(project.total)}
                    </span>
                    {project.year && <span className="tabular-nums">· {project.year}</span>}
                  </p>
                  <h3 className="mt-2 font-ed-serif text-xl leading-tight">
                    {project.title}
                  </h3>
                </div>
              </ProjectLinkCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
