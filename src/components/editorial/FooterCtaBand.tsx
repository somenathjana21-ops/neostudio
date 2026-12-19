"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface FooterCtaBandProps {
  email?: string;
}

/**
 * Single closing conversion block rendered at the top of the public footer.
 * Suppressed on /contact so the inquiry page never duplicates its own CTA.
 */
export function FooterCtaBand({ email }: FooterCtaBandProps) {
  const pathname = usePathname();
  if (pathname === "/contact") return null;

  const cleanEmail = email?.trim();

  return (
    <div className="mb-12 border-b border-ed-hairline-dark pb-12 sm:mb-14 sm:pb-16">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="auren-eyebrow text-ed-paper-muted">
            New commissions · Reply within 1 business day
          </p>
          <h2 className="auren-heading mt-4 max-w-[16ch] text-[clamp(2.35rem,5.4vw,4.75rem)] text-ed-paper">
            Have a project in mind?
          </h2>
          <p className="mt-4 max-w-[46ch] text-[15px] leading-[1.55] text-ed-paper-muted">
            Fixed-scope sprints or ongoing creative partnerships. Tell us what
            you are building and we will respond with clear next steps.
          </p>
        </div>

        <div className="flex flex-col items-start gap-4 lg:items-end">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/contact"
              className="inline-flex min-h-[44px] items-center rounded-full bg-ed-pure px-6 text-[13px] font-medium text-ed-ink transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
            >
              Start a project ↗
            </Link>
            <Link
              href="/work"
              className="inline-flex min-h-[44px] items-center rounded-full border border-ed-hairline-dark px-6 text-[13px] font-medium text-ed-paper transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
            >
              Explore work
            </Link>
          </div>
          {cleanEmail && (
            <a
              href={`mailto:${cleanEmail}`}
              className="inline-flex min-h-[44px] items-center text-[13px] text-ed-paper-muted underline decoration-ed-hairline-dark underline-offset-4 transition-colors hover:text-ed-paper hover:decoration-ed-acid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
            >
              {cleanEmail}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
