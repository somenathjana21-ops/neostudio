"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/Button";

interface HeaderProps {
  badgeText?: string;
}

export function Header({ badgeText = "AVAILABLE FOR Q3/Q4" }: HeaderProps) {
  const pathname = usePathname();

  const navLinks = [
    { href: "/work", label: "WORK" },
    { href: "/team", label: "TEAM" },
    { href: "/contact", label: "CONTACT" },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b-3 border-ink bg-paper/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3 sm:px-8">
        {/* Brand Logo */}
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="group flex items-center gap-2"
          >
            <span className="border-2 border-ink bg-ink px-2 py-0.5 font-display text-lg sm:text-xl font-black text-paper transition-transform group-hover:-rotate-2">
              NEO
            </span>
            <span className="font-display text-lg sm:text-xl font-black tracking-tight text-ink">
              STUDIO
            </span>
          </Link>

          {/* Availability Pill */}
          {badgeText && badgeText.trim().length > 0 && (
            <div className="hidden lg:flex items-center gap-2 border-2 border-ink bg-paper-dark px-3 py-1 font-mono text-[11px] font-bold text-ink shadow-[2px_2px_0_0_var(--color-ink)]">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-acid border border-ink animate-pulse" />
              <span>{badgeText}</span>
            </div>
          )}
        </div>

        {/* Navigation & CTA */}
        <div className="flex items-center gap-3 sm:gap-6">
          <nav aria-label="Main Navigation" className="flex items-center gap-1 sm:gap-2">
            {navLinks.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center border-2 border-transparent px-3 py-2 font-mono text-xs font-bold tracking-wider uppercase transition-all ${
                    isActive
                      ? "border-ink bg-acid text-ink shadow-[2px_2px_0_0_var(--color-ink)]"
                      : "text-ink hover:border-ink hover:bg-paper-dark"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <Button href="/contact" surface="electric" size="sm" className="hidden sm:inline-flex">
            START A PROJECT
          </Button>
        </div>
      </div>
    </header>
  );
}
