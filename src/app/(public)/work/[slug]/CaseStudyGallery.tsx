"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import type { MediaRow } from "@/lib/server/projectMedia";

function isOptimizablePortfolioUrl(url: string | null): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname.endsWith(".supabase.co") &&
      parsed.pathname.startsWith("/storage/v1/object/public/portfolio/")
    );
  } catch {
    return false;
  }
}

interface CaseStudyGalleryProps {
  media: MediaRow[];
}

export function CaseStudyGallery({ media }: CaseStudyGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const dialogRef = useRef<HTMLDivElement>(null);

  const isOpen = selectedIndex !== null;
  const currentItem = selectedIndex !== null ? media[selectedIndex] : null;

  const handleOpen = (idx: number) => {
    setSelectedIndex(idx);
  };

  const handleClose = useCallback(() => {
    const prevIdx = selectedIndex;
    setSelectedIndex(null);
    if (prevIdx !== null && triggerRefs.current[prevIdx]) {
      triggerRefs.current[prevIdx]?.focus();
    }
  }, [selectedIndex]);

  const handlePrev = useCallback(() => {
    setSelectedIndex((prev) => {
      if (prev === null) return null;
      return prev > 0 ? prev - 1 : media.length - 1;
    });
  }, [media.length]);

  const handleNext = useCallback(() => {
    setSelectedIndex((prev) => {
      if (prev === null) return null;
      return prev < media.length - 1 ? prev + 1 : 0;
    });
  }, [media.length]);

  // Handle keyboard events (Escape, ArrowLeft, ArrowRight, Tab trapping)
  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      } else if (e.key === "Tab") {
        if (!dialogRef.current) return;
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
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

    window.addEventListener("keydown", handleKeyDown);

    // Initial focus on dialog or close button
    const timer = setTimeout(() => {
      if (dialogRef.current) {
        const closeBtn = dialogRef.current.querySelector<HTMLButtonElement>('[data-lightbox-close]');
        if (closeBtn) closeBtn.focus();
        else dialogRef.current.focus();
      }
    }, 50);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, handleClose, handlePrev, handleNext]);

  if (media.length === 0) return null;

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {media.map((item, idx) => {
          // Asymmetric media spans: alternating 7 cols / 5 cols, full 12 cols for every 3rd
          const mod = idx % 3;
          let colSpan = "md:col-span-6";
          if (mod === 0) colSpan = "md:col-span-7";
          else if (mod === 1) colSpan = "md:col-span-5";
          else if (mod === 2) colSpan = "md:col-span-12";

          return (
            <div key={item.id} className={`${colSpan} flex flex-col`}>
              <figure className="bg-ed-stone p-3">
                <button
                  ref={(el) => {
                    triggerRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => handleOpen(idx)}
                  className="group relative block w-full cursor-zoom-in overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-cobalt"
                  aria-label={`Open deliverable ${idx + 1}: ${item.caption || item.alt_text || "Project Media"}`}
                >
                  {isOptimizablePortfolioUrl(item.public_url) ? (
                    <Image
                      src={item.public_url}
                      alt={item.alt_text || "Project deliverable"}
                      width={item.width ?? 1600}
                      height={item.height ?? 1000}
                      loading="lazy"
                      decoding="async"
                      sizes={
                        mod === 2
                          ? "(max-width: 767px) 100vw, 1380px"
                          : mod === 0
                            ? "(max-width: 767px) 100vw, 58vw"
                            : "(max-width: 767px) 100vw, 42vw"
                      }
                      className="h-auto w-full"
                    />
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={item.public_url || ""}
                      alt={item.alt_text || "Project deliverable"}
                      loading="lazy"
                      decoding="async"
                      className="h-auto w-full"
                    />
                  )}
                  <span className="absolute bottom-2 right-2 rounded-full bg-ed-paper px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ed-ink opacity-0 transition-opacity group-hover:opacity-100">
                    Expand ↗
                  </span>
                </button>

                {item.caption && (
                  <figcaption className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted">
                    {item.caption}
                  </figcaption>
                )}
              </figure>
            </div>
          );
        })}
      </div>

      {/* Accessible Lightbox Modal with Arrow Navigation */}
      {isOpen && currentItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Project Deliverable Media Lightbox"
          ref={dialogRef}
          tabIndex={-1}
          className="ed-focus-dark fixed inset-0 z-50 flex flex-col items-center justify-center bg-ed-obsidian p-4 sm:p-8"
        >
          {/* Top Control Bar */}
          <div className="mb-4 flex w-full max-w-5xl items-center justify-between border-b border-ed-hairline-dark pb-4 font-mono text-xs text-ed-paper">
            <div className="flex items-center gap-4">
              <span className="rounded-full bg-ed-acid px-3 py-1 font-bold uppercase text-ed-ink">
                {selectedIndex + 1} / {media.length}
              </span>
              <span className="hidden uppercase text-ed-paper-muted sm:inline">
                {currentItem.caption || currentItem.alt_text || "Project artifact"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="mr-2 hidden text-[11px] text-ed-paper-muted md:inline">
                ← / → navigate · ESC close
              </span>
              <button
                data-lightbox-close
                type="button"
                onClick={handleClose}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-ed-hairline-dark bg-ed-charcoal px-4 font-mono text-xs uppercase text-ed-paper transition-colors hover:bg-ed-paper hover:text-ed-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
                aria-label="Close Lightbox"
              >
                Close ✕
              </button>
            </div>
          </div>

          {/* Main Image View Area */}
          <div className="relative w-full max-w-5xl flex-1 flex items-center justify-center min-h-0">
            {/* Previous Button */}
            {media.length > 1 && (
              <button
                type="button"
                onClick={handlePrev}
                className="absolute left-2 z-20 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-ed-hairline-dark bg-ed-charcoal p-3 font-mono text-sm text-ed-paper transition-colors hover:bg-ed-paper hover:text-ed-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid sm:-left-12"
                aria-label="Previous image"
              >
                ←
              </button>
            )}

            <div className="flex max-h-full max-w-full items-center justify-center overflow-hidden bg-ed-charcoal shadow-ed-ambient">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentItem.public_url || ""}
                alt={currentItem.alt_text || "Project Media"}
                decoding="async"
                className="max-h-[75vh] w-auto max-w-full object-contain"
              />
            </div>

            {/* Next Button */}
            {media.length > 1 && (
              <button
                type="button"
                onClick={handleNext}
                className="absolute right-2 z-20 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-ed-hairline-dark bg-ed-charcoal p-3 font-mono text-sm text-ed-paper transition-colors hover:bg-ed-paper hover:text-ed-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid sm:-right-12"
                aria-label="Next image"
              >
                →
              </button>
            )}
          </div>

          {/* Bottom Caption Bar */}
          {currentItem.caption && (
            <div className="mt-4 w-full max-w-5xl border border-ed-hairline-dark bg-ed-charcoal px-3 py-2 text-center font-mono text-xs uppercase tracking-[0.14em] text-ed-paper-muted">
              {currentItem.caption}
            </div>
          )}
        </div>
      )}
    </>
  );
}
