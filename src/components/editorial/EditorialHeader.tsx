"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { useEditorialTheme } from "./EditorialThemeProvider";
import { MobileScrollMenu, type MobileMenuItem } from "./MobileScrollMenu";

interface EditorialHeaderProps {
  badgeText?: string;
}

const STACKED_NAV = [
  { href: "/work", label: "Work" },
  { href: "/#services", label: "Services" },
  { href: "/team", label: "Team" },
  { href: "/testimonials", label: "Testimonials" },
  { href: "/work?view=index&layout=ledger", label: "Archive" },
];

const COMPACT_NAV = [
  { href: "/work", label: "Work" },
  { href: "/#services", label: "Services" },
  { href: "/team", label: "Team" },
  { href: "/testimonials", label: "Testimonials" },
];

const MOBILE_ITEMS: MobileMenuItem[] = [
  { href: "/", label: "Studio", meta: "01" },
  { href: "/work", label: "Work", meta: "02" },
  { href: "/#services", label: "Services", meta: "03" },
  { href: "/team", label: "Team", meta: "04" },
  { href: "/testimonials", label: "Testimonials", meta: "05" },
  { href: "/contact", label: "Start a project", meta: "06" },
];

export function EditorialHeader({ badgeText }: EditorialHeaderProps) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useEditorialTheme();
  const isDark = theme === "dark";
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

  const cleanBadge = badgeText?.trim() ?? "";

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href.includes("?") || href.includes("#")) return false;
    return pathname?.startsWith(href);
  };

  const activeMobileIndex = Math.max(
    0,
    MOBILE_ITEMS.findIndex((item) => isActive(item.href)),
  );

  return (
    <>
      {/* Primary Auren 3-zone top bar (sits clean at top of document flow) */}
      <header className="relative z-40 bg-ed-paper text-ed-ink transition-colors duration-200">
        {/* Desktop 3-zone Auren layout: wordmark | stacked vertical column (~62%) | Theme + Contact far right */}
        <div className="mx-auto hidden max-w-[1600px] grid-cols-12 items-start px-6 pt-5 pb-4 md:grid lg:px-8">
          <div className="col-span-4 flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center text-[15px] font-semibold tracking-[-0.04em] text-ed-ink transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ed-ink"
            >
              neostudio
            </Link>
            {cleanBadge.length > 0 && (
              <Link
                href="/contact"
                aria-label={`${cleanBadge} — start a project`}
                className="hidden min-h-[44px] items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.09em] text-ed-ink-muted transition-colors hover:text-ed-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink xl:inline-flex"
              >
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-ed-ink" />
                <span>{cleanBadge}</span>
              </Link>
            )}
          </div>

          <nav
            aria-label="Primary"
            className="col-span-2 col-start-7 flex flex-col items-start gap-0.5 text-[12px] font-medium leading-[1.35] tracking-[-0.01em]"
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

          <div className="col-span-3 col-start-10 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              title={isDark ? "Light mode" : "Dark mode"}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ed-hairline-light text-ed-ink transition-colors hover:bg-ed-stone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink"
            >
              {isDark ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <Link
              href="/contact"
              aria-current={isActive("/contact") ? "page" : undefined}
              className="ed-contact-cta inline-flex min-h-[44px] items-center gap-2.5 whitespace-nowrap rounded-full bg-ed-obsidian px-5 text-[12px] font-medium tracking-[-0.01em] text-ed-paper transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink"
            >
              <span aria-hidden="true" className="relative flex h-2 w-2 items-center justify-center">
                <span className="ed-contact-dot-ping ed-contact-dot absolute inline-flex h-full w-full rounded-full" />
                <span className="ed-contact-dot relative inline-flex h-2 w-2 rounded-full" />
              </span>
              <span>Start a project</span>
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
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              className="inline-flex h-11 w-11 items-center justify-center border border-ed-hairline-light text-ed-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink"
            >
              {isDark ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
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
          <nav aria-label="Compact" className="flex items-center gap-5">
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
            <button
              type="button"
              onClick={toggleTheme}
              tabIndex={scrolled ? 0 : -1}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ed-hairline-light text-ed-ink transition-colors hover:bg-ed-stone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink"
            >
              {isDark ? (
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
            <Link
              href="/contact"
              tabIndex={scrolled ? 0 : -1}
              aria-current={isActive("/contact") ? "page" : undefined}
              className="ed-contact-cta inline-flex min-h-[38px] items-center gap-2 whitespace-nowrap rounded-full bg-ed-obsidian px-4 text-[12px] font-medium tracking-[-0.01em] text-ed-paper transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-ink"
            >
              <span aria-hidden="true" className="relative flex h-1.5 w-1.5 items-center justify-center">
                <span className="ed-contact-dot-ping ed-contact-dot absolute inline-flex h-full w-full rounded-full" />
                <span className="ed-contact-dot relative inline-flex h-1.5 w-1.5 rounded-full" />
              </span>
              <span>Start a project</span>
            </Link>
          </nav>
        </div>
      </div>

      {/* Full-screen obsidian mobile menu with animated scrollable wheel */}
      {open && (
        <div className="ed-focus-dark fixed inset-0 z-50 flex flex-col bg-ed-obsidian px-6 py-5 text-ed-paper md:hidden">
          <div className="flex items-center justify-between pb-3 border-b border-ed-hairline-dark">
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

          <MobileScrollMenu
            items={MOBILE_ITEMS}
            activeIndex={activeMobileIndex}
            onNavigate={() => setOpen(false)}
          />

          <div className="flex items-center justify-between gap-4 border-t border-ed-hairline-dark pt-4">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-ed-hairline-dark px-4 text-[12px] font-medium text-ed-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
            >
              {isDark ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{isDark ? "Light mode" : "Dark mode"}</span>
            </button>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ed-paper-muted">
              Scroll to browse
            </p>
          </div>
        </div>
      )}
    </>
  );
}
