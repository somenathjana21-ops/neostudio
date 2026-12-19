"use client";

import { useState } from "react";

interface EditorialPortraitProps {
  src?: string | null;
  name: string;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
}

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/** Editorial portrait plate with a clean monogram fallback for broken avatars. */
export function EditorialPortrait({
  src,
  name,
  className = "",
  imageClassName = "",
  priority = false,
}: EditorialPortraitProps) {
  const [failed, setFailed] = useState(false);

  return (
    <span className={`@container relative block overflow-hidden bg-ed-stone ${className}`}>
      {src && !failed ? (
        // External avatar hosts are user-supplied and cannot be added to the
        // Next.js image allow-list safely.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={`${name} portrait`}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover ${imageClassName}`}
        />
      ) : (
        <span className="flex h-full w-full items-center justify-center p-3">
          <span className="flex h-full w-full items-center justify-center border border-ed-hairline-light">
            <span
              aria-hidden="true"
              className="font-ed-serif text-[clamp(2.75rem,28cqw,7.5rem)] italic leading-none text-ed-ink-muted"
            >
              {initialsOf(name)}
            </span>
          </span>
        </span>
      )}
    </span>
  );
}
