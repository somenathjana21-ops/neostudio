"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Tag } from "@/components/ui/Tag";
import { Button } from "@/components/ui/Button";

interface PanelNavProps {
  member: {
    id: string;
    displayName: string;
    role: "admin" | "member";
  };
}

export function PanelNav({ member }: PanelNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const navItems = [
    { label: "Dashboard", href: "/panel" },
    { label: "My Profile", href: "/panel/profile" },
    { label: "Clients", href: "/panel/clients" },
    { label: "Portfolio", href: "/panel/portfolio" },
    { label: "Site Content", href: "/panel/content" },
    { label: "Inquiries", href: "/panel/inquiries" },
  ];

  // Admin-only nav item is hidden from non-admin members
  if (member.role === "admin") {
    navItems.push({ label: "Team & Codes", href: "/panel/team" });
  }

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch {
      router.push("/login");
    }
  };

  return (
    <>
      {/* Top mobile bar */}
      <div className="md:hidden flex items-center justify-between p-4 bg-[var(--paper)] border-b-[3px] border-[var(--ink)]">
        <div className="flex items-center gap-2">
          <Link href="/panel" className="font-display text-xl uppercase tracking-tight">
            NEOSTUDIO
          </Link>
          <Tag surface="paper" size="sm" pill={false}>
            {member.role}
          </Tag>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 font-mono text-xs uppercase font-bold border-[2px] border-[var(--ink)] min-h-[44px] min-w-[44px] flex items-center justify-center"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? "[✕]" : "[MENU]"}
        </button>
      </div>

      {/* Sidebar navigation */}
      <aside
        className={`${
          mobileOpen ? "flex" : "hidden"
        } md:flex flex-col justify-between w-full md:w-64 bg-[var(--paper)] border-r-[3px] border-[var(--ink)] p-6 shrink-0 md:min-h-screen z-20`}
      >
        <div className="flex flex-col gap-8">
          {/* Studio Brand */}
          <div className="hidden md:flex flex-col gap-1 pb-6 border-b-[3px] border-[var(--ink)]">
            <Link
              href="/panel"
              style={{ fontFamily: "var(--font-display)" }}
              className="text-2xl uppercase tracking-tight hover:text-[var(--electric)]"
            >
              NEOSTUDIO
            </Link>
            <span className="font-mono text-[10px] uppercase font-bold text-[var(--smoke)] tracking-widest">
              COLLECTIVE WORKSHOP
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-2">
            {navItems.map((item) => {
              const isActive =
                item.href === "/panel"
                  ? pathname === "/panel"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  style={{
                    backgroundColor: isActive ? "var(--ink)" : "transparent",
                    color: isActive ? "var(--paper)" : "var(--ink)",
                    border: isActive ? "2px solid var(--ink)" : "2px solid transparent",
                  }}
                  className="px-3 py-2.5 font-mono text-xs uppercase font-bold tracking-wider transition-all hover:border-[var(--ink)] min-h-[44px] flex items-center"
                >
                  <span className="mr-2 opacity-50">/</span>
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Member Profile Footer */}
        <div className="flex flex-col gap-4 pt-6 border-t-[3px] border-[var(--ink)] mt-8 md:mt-0">
          <div className="flex items-center justify-between">
            <div className="flex flex-col overflow-hidden pr-2">
              <span className="font-mono text-xs font-bold truncate">
                {member.displayName}
              </span>
              <span className="font-mono text-[10px] text-[var(--smoke)] uppercase">
                {member.role} role
              </span>
            </div>
            <Tag surface={member.role === "admin" ? "acid" : "paper"} size="sm">
              {member.role}
            </Tag>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? "EXITING..." : "SIGN OUT"}
          </Button>
        </div>
      </aside>
    </>
  );
}
