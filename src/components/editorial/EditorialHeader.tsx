"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface EditorialHeaderProps {
  badgeText?: string;
}

const STACKED_NAV = [
  { href: "/work", label: "Projects" },
  { href: "/work?view=index&layout=ledger", label: "Archive" },
  { href: "/", label: "The Studio" },
  { href: "/team", label: "Team" },
  { href: "/testimonials", label: "Testimonials" },
];

const COMPACT_NAV = [
  { href: "/work", label: "Projects" },
  { href: "/team", label: "Team" },
  { href: "/testimonials", label: "Testimonials" },
  { href: "/contact", label: "Contact" },
];

export function EditorialHeader({ badgeText }: EditorialHeaderProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 140);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href.includes("?")) return false;
    return pathname?.startsWith(href);
  };

  return (
    <>
      {/* Primary Auren 3-zone top bar (sits clean at top of document flow) */}
      <header className="relative z-40 bg-ed-paper text-ed-ink">
        {/* Desktop 3-zone Auren layout: wordmark | stacked vertical column (~62%) | Contact far right */}
        <div className="mx-auto hidden max-w-[1600px] grid-cols-12 items-start px-6 pt-5 pb-4 md:grid lg:px-8">
          <div className="col-span-4 flex items-center gap-4">
            <Link
              href="/"
              className="text-[15px] font-semibold tracking-[-0.04em] text-ed-ink transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ed-ink"
            >
              neostudio
            </Link>
            {badgeText && badgeText.trim().length > 0 && (
              <span className="hidden items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.09em] text-ed-ink-muted xl:inline-flex">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-ed-ink" />
                {badgeText}
              </span>
            )}
          </div>

          <nav
            aria-label="Primary"
            className="col-span-4 col-start-8 flex flex-col items-start gap-0.5 text-[12px] font-medium leading-[1.35] tracking-[-0.01em]"
          >
            {STACKED_NAV.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={`transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink ${
                  isActive(link.href)
                    ? "text-ed-ink underline decoration-ed-ink/30 underline-offset-4"
                    : "text-ed-ink-muted hover:text-ed-ink"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="col-span-1 col-start-12 flex justify-end">
            <Link
              href="/contact"
              aria-current={isActive("/contact") ? "page" : undefined}
              className={`text-[12px] font-medium leading-[1.35] tracking-[-0.01em] transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ed-ink ${
                isActive("/contact") ? "underline underline-offset-4" : ""
              }`}
            >
              Contact
            </Link>
          </div>
        </div>

        {/* Mobile single-row bar */}
        <div className="flex h-16 items-center justify-between px-4 sm:px-6 md:hidden">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center text-[15px] font-semibold tracking-[-0.04em] text-ed-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink"
          >
            neostudio
          </Link>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-label="Open menu"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-ed-hairline-light px-4 text-[12px] font-medium text-ed-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink"
          >
            Menu
          </button>
        </div>
      </header>

      {/* Subtle floating compact desktop bar that glides in after scrolling past hero top */}
      <div
        aria-hidden={!scrolled}
        className={`fixed inset-x-0 top-0 z-40 hidden border-b border-ed-hairline-light bg-ed-paper/90 backdrop-blur-md transition-all duration-300 md:block ${
          scrolled
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-full opacity-0"
        }`}
      >
        <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between px-6 lg:px-8">
          <Link
            href="/"
            tabIndex={scrolled ? 0 : -1}
            className="inline-flex min-h-[44px] items-center text-[15px] font-semibold tracking-[-0.04em] text-ed-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink"
          >
            neostudio
          </Link>
          <nav aria-label="Compact" className="flex items-center gap-6">
            {COMPACT_NAV.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                tabIndex={scrolled ? 0 : -1}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={`inline-flex min-h-[44px] items-center text-[12px] font-medium tracking-[-0.01em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink ${
                  isActive(link.href)
                    ? "text-ed-ink"
                    : "text-ed-ink-muted hover:text-ed-ink"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {/* Full-screen obsidian mobile menu */}
      {open && (
        <div className="ed-focus-dark fixed inset-0 z-50 flex flex-col bg-ed-obsidian px-6 py-5 text-ed-paper md:hidden">
          <div className="flex items-center justify-between">
            <span className="text-[15px] font-semibold tracking-[-0.04em]">
              neostudio
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-ed-hairline-dark text-lg text-ed-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
            >
              ×
            </button>
          </div>
          <nav aria-label="Menu" className="mt-14 flex flex-col gap-1">
            {[
              { href: "/", label: "The Studio" },
              { href: "/work", label: "Projects" },
              { href: "/team", label: "Team" },
              { href: "/testimonials", label: "Testimonials" },
              { href: "/contact", label: "Contact" },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="inline-flex min-h-[52px] items-center text-[clamp(2.25rem,10vw,3.5rem)] font-medium leading-[1.02] tracking-[-0.04em] text-ed-paper transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          {badgeText && badgeText.trim().length > 0 && (
            <p className="mt-auto text-[11px] font-medium uppercase tracking-[0.09em] text-ed-paper-muted">
              {badgeText}
            </p>
          )}
        </div>
      )}
    </>
  );
}
