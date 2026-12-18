"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface EditorialHeaderProps {
  badgeText?: string;
}

const NAV = [
  { href: "/work", label: "Work" },
  { href: "/team", label: "Team" },
  { href: "/contact", label: "Contact" },
];

export function EditorialHeader({ badgeText }: EditorialHeaderProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname?.startsWith(href);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-ed-hairline-light bg-ed-paper/85 backdrop-blur-md">
        <div className="relative mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center text-base font-semibold tracking-tight text-ed-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-cobalt"
            >
              NEOSTUDIO
            </Link>
            {badgeText && badgeText.trim().length > 0 && (
              <span className="hidden items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted lg:flex">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-ed-cobalt" />
                {badgeText}
              </span>
            )}
          </div>

          <nav
            aria-label="Primary"
            className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 rounded-full border border-ed-hairline-light bg-ed-paper/80 p-1 backdrop-blur-md md:flex"
          >
            {NAV.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={`inline-flex min-h-[44px] items-center rounded-full px-4 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-cobalt ${
                  isActive(link.href)
                    ? "bg-ed-obsidian text-ed-paper"
                    : "text-ed-ink hover:bg-ed-stone"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/contact"
              className="hidden min-h-[44px] items-center rounded-full bg-ed-cobalt px-5 text-sm font-medium text-ed-paper transition-colors hover:bg-ed-obsidian focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-cobalt sm:inline-flex"
            >
              Start a project ↗
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-label="Open menu"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-ed-hairline-light bg-ed-paper/80 px-4 text-sm text-ed-ink backdrop-blur-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-cobalt md:hidden"
            >
              Menu
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-ed-obsidian px-6 py-5 text-ed-paper md:hidden">
          <div className="flex items-center justify-between">
            <span className="text-base font-semibold tracking-tight">NEOSTUDIO</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-ed-hairline-dark text-ed-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
            >
              ×
            </button>
          </div>
          <nav aria-label="Menu" className="mt-16 flex flex-col gap-2">
            {[{ href: "/", label: "Home" }, ...NAV].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="inline-flex min-h-[44px] items-center font-ed-serif text-5xl leading-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          {badgeText && badgeText.trim().length > 0 && (
            <p className="mt-auto font-mono text-[11px] uppercase tracking-[0.14em] text-ed-paper-muted">
              {badgeText}
            </p>
          )}
        </div>
      )}
    </>
  );
}
