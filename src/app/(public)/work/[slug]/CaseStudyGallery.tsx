"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import type { MediaRow } from "@/lib/server/projectMedia";
import { TapeStrip } from "@/components/ui/TapeStrip";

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
              <figure className="relative border-3 border-ink bg-paper shadow-[6px_6px_0_0_var(--color-ink)] p-3">
                {idx % 2 === 1 && (
                  <div className="absolute -top-3 -right-6 z-10">
                    <TapeStrip rotation={15} width={100} />
                  </div>
                )}

                <button
                  ref={(el) => {
                    triggerRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => handleOpen(idx)}
                  className="group relative block w-full overflow-hidden border-2 border-ink bg-ink/5 cursor-zoom-in text-left focus:outline-none focus:ring-4 focus:ring-electric"
                  aria-label={`Open deliverable ${idx + 1}: ${item.caption || item.alt_text || "Project Media"}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.public_url || ""}
                    alt={item.alt_text || "Project deliverable"}
                    className="w-full h-auto object-cover grayscale contrast-125 group-hover:grayscale-0 group-hover:contrast-100 transition-all duration-300"
                  />
                  <div className="absolute bottom-2 right-2 border border-ink bg-paper px-2 py-0.5 font-mono text-[10px] font-bold uppercase opacity-0 group-hover:opacity-100 transition-opacity">
                    EXPAND ↗
                  </div>
                </button>

                {item.caption && (
                  <figcaption className="mt-2 font-mono text-xs text-muted uppercase">
                    {"//"} {item.caption}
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
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-ink/90 p-4 sm:p-8 backdrop-blur-sm"
        >
          {/* Top Control Bar */}
          <div className="w-full max-w-5xl flex items-center justify-between pb-4 font-mono text-xs text-paper border-b-2 border-paper/20 mb-4">
            <div className="flex items-center gap-4">
              <span className="bg-acid text-ink px-2 py-0.5 font-bold uppercase">
                DELIVERABLE {selectedIndex + 1} / {media.length}
              </span>
              <span className="hidden sm:inline text-paper/70 uppercase">
                {currentItem.caption || currentItem.alt_text || "PROJECT ARTIFACT"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden md:inline text-paper/40 text-[11px] mr-2">
                [← / → TO NAVIGATE, ESC TO CLOSE]
              </span>
              <button
                data-lightbox-close
                type="button"
                onClick={handleClose}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border-2 border-paper bg-ink px-4 py-2 font-mono text-xs font-bold uppercase text-paper shadow-[2px_2px_0_0_var(--color-paper)] hover:bg-acid hover:text-ink transition-colors"
                aria-label="Close Lightbox"
              >
                CLOSE [ESC] ✕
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
                className="absolute left-2 sm:-left-12 z-20 min-h-[44px] min-w-[44px] flex items-center justify-center border-2 border-paper bg-ink p-3 font-mono text-sm font-bold text-paper shadow-[3px_3px_0_0_var(--color-paper)] hover:bg-acid hover:text-ink transition-colors"
                aria-label="Previous image"
              >
                ←
              </button>
            )}

            <div className="max-h-full max-w-full border-3 border-paper bg-ink shadow-[10px_10px_0_0_var(--color-paper)] overflow-hidden flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentItem.public_url || ""}
                alt={currentItem.alt_text || "Project Media"}
                className="max-h-[75vh] w-auto max-w-full object-contain"
              />
            </div>

            {/* Next Button */}
            {media.length > 1 && (
              <button
                type="button"
                onClick={handleNext}
                className="absolute right-2 sm:-right-12 z-20 min-h-[44px] min-w-[44px] flex items-center justify-center border-2 border-paper bg-ink p-3 font-mono text-sm font-bold text-paper shadow-[3px_3px_0_0_var(--color-paper)] hover:bg-acid hover:text-ink transition-colors"
                aria-label="Next image"
              >
                →
              </button>
            )}
          </div>

          {/* Bottom Caption Bar */}
          {currentItem.caption && (
            <div className="w-full max-w-5xl mt-4 text-center font-mono text-xs text-paper/80 bg-ink border border-paper/30 py-1 px-3">
              {"//"} {currentItem.caption}
            </div>
          )}
        </div>
      )}
    </>
  );
}
