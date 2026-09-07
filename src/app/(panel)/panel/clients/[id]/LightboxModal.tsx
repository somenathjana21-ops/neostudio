"use client";

import React, { useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";

interface LightboxModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  imageName: string;
}

export default function LightboxModal({
  isOpen,
  onClose,
  imageUrl,
  imageName,
}: LightboxModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (document.activeElement instanceof HTMLElement) {
      previousFocusRef.current = document.activeElement;
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = setTimeout(() => {
      if (dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length > 0) {
          focusable[0].focus();
        } else {
          dialogRef.current.focus();
        }
      }
    }, 50);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = originalOverflow;
      if (previousFocusRef.current) {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
      return;
    }

    if (e.key === "Tab") {
      if (!dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;

      const firstElement = focusable[0];
      const lastElement = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="presentation"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Image preview: ${imageName}`}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        className="relative flex max-h-[90vh] max-w-4xl flex-col border-3 border-ink bg-paper shadow-[8px_8px_0_0_var(--color-ink)] focus:outline-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header bar */}
        <div className="flex items-center justify-between border-b-3 border-ink bg-paper-dark px-4 py-3">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-ink truncate mr-4">
            {imageName || "IMAGE_PREVIEW"}
          </span>
          <div className="flex items-center gap-2">
            <a
              href={imageUrl}
              download={imageName}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center border-2 border-ink bg-paper px-4 py-2 min-h-[44px] min-w-[44px] font-mono text-xs font-bold text-ink uppercase shadow-[2px_2px_0_0_var(--color-ink)] hover:bg-acid active:translate-x-0.5 active:translate-y-0.5"
            >
              DOWNLOAD ↓
            </a>
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              aria-label="Close image preview"
              className="min-h-[44px] min-w-[44px] px-3 font-mono text-xs"
            >
              ✕ CLOSE
            </Button>
          </div>
        </div>

        {/* Image viewport */}
        <div className="relative flex items-center justify-center overflow-auto p-4 max-h-[75vh]">
          {/* Using img or Image for dynamic external signed url */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={imageName || "Client Vault Image"}
            className="max-h-[70vh] max-w-full border-2 border-ink object-contain shadow-[4px_4px_0_0_var(--color-ink)]"
          />
        </div>

        {/* Footer info */}
        <div className="border-t-2 border-ink bg-paper px-4 py-2 text-right">
          <span className="font-mono text-[11px] text-muted uppercase">
            SECURE VAULT ATTACHMENT • 60S TEMPORARY TOKEN
          </span>
        </div>
      </div>
    </div>
  );
}
