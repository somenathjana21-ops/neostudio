"use client";

import { usePathname } from "next/navigation";
import { QuickInquiryForm } from "./QuickInquiryForm";

interface FooterInquiryBandProps {
  headline: string;
  subheading: string;
  location: string;
  email: string;
}

/** Suppresses the footer quick-inquiry form on /contact where the full form lives. */
export function FooterInquiryBand({
  headline,
  subheading,
  location,
  email,
}: FooterInquiryBandProps) {
  const pathname = usePathname();
  if (pathname === "/contact") return null;

  return (
    <div className="border-b border-ed-hairline-dark">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-4 py-20 sm:px-8 lg:grid-cols-2">
        <div>
          <h2 className="font-ed-serif text-5xl leading-[1.02] sm:text-6xl">
            {headline}
          </h2>
          <p className="mt-5 max-w-md text-ed-paper-muted">{subheading}</p>
          <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.14em] text-ed-paper-muted">
            {location} · {email}
          </p>
        </div>
        <QuickInquiryForm />
      </div>
    </div>
  );
}
