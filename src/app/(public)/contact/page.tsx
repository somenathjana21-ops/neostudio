import { getSiteContent } from "@/lib/server/siteContent";
import { EditorialContactForm } from "@/components/editorial/EditorialContactForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Start a project — NEOSTUDIO",
  description:
    "Tell NEOSTUDIO what you are building — websites, brand identity, packaging, short-form video, or illustration. Reply within one business day.",
  alternates: {
    canonical: "/contact",
  },
};

function cleanHandle(value: string): string {
  return value.replace(/^@/, "").replace(/[^a-zA-Z0-9_.-]/g, "");
}

const NEXT_STEPS = [
  {
    step: "01",
    label: "Review",
    detail: "We read every brief and reply within 1 business day.",
  },
  {
    step: "02",
    label: "Scope",
    detail: "You get clear deliverables, timeline, and a fixed quote.",
  },
  {
    step: "03",
    label: "Ship",
    detail: "Direct collaboration with the team building your work.",
  },
] as const;

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; project?: string }>;
}) {
  const [blurb, header, params] = await Promise.all([
    getSiteContent("contact.blurb"),
    getSiteContent("site.header"),
    searchParams,
  ]);

  const cleanEmail = blurb.email.trim();
  const cleanSecondary = blurb.secondaryEmail?.trim() ?? "";

  const socialLinks = [
    blurb.twitter
      ? {
          label: "X / Twitter",
          href: `https://x.com/${cleanHandle(blurb.twitter)}`,
          handle: cleanHandle(blurb.twitter),
        }
      : null,
    blurb.telegram
      ? {
          label: "Telegram",
          href: `https://t.me/${cleanHandle(blurb.telegram)}`,
          handle: cleanHandle(blurb.telegram),
        }
      : null,
    blurb.github
      ? {
          label: "GitHub",
          href: `https://github.com/${cleanHandle(blurb.github)}`,
          handle: cleanHandle(blurb.github),
        }
      : null,
  ].filter(
    (link): link is { label: string; href: string; handle: string } =>
      link !== null && link.handle.length > 0,
  );

  return (
    <div className="bg-ed-paper text-ed-ink">
      <section aria-label="Start a project">
        <div className="grid lg:grid-cols-[45fr_55fr]">
          <div className="ed-focus-dark bg-ed-obsidian px-4 py-16 text-ed-paper sm:px-8 sm:py-24 lg:min-h-[760px] lg:px-12 lg:py-28">
            <div className="lg:sticky lg:top-24">
              <p className="auren-eyebrow text-ed-paper-muted">
                New commissions
              </p>
              <h1 className="auren-display-tight mt-5 max-w-[11ch] text-[clamp(3.1rem,6.8vw,6.25rem)] text-ed-paper">
                Bring us the clear brief.
              </h1>
              <p className="mt-7 max-w-[42ch] text-base leading-relaxed text-ed-paper-muted sm:text-lg">
                Name the problem, the deadline, and what success must look like.
                A senior member of the collective reads every brief.
              </p>

              <div className="mt-10 flex items-center gap-3 border-t border-ed-hairline-dark pt-5 font-mono text-[11px] uppercase tracking-[0.14em] text-ed-paper">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-ed-acid" />
                {header.badgeText.trim() || "Booking new projects"}
              </div>

              <ol
                aria-label="How we work"
                className="mt-8 space-y-4 border-t border-ed-hairline-dark pt-6"
              >
                {NEXT_STEPS.map((item) => (
                  <li key={item.step} className="grid grid-cols-[2.25rem_1fr] gap-2">
                    <span className="font-mono text-[11px] tabular-nums text-ed-acid">
                      {item.step}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-ed-paper">
                        {item.label}
                      </p>
                      <p className="mt-0.5 text-sm text-ed-paper-muted">
                        {item.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-10 space-y-7 border-t border-ed-hairline-dark pt-6">
                {cleanEmail && (
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ed-paper-muted">
                      Primary email
                    </p>
                    <a
                      href={`mailto:${cleanEmail}`}
                      className="mt-2 inline-flex min-h-[44px] items-center break-all font-ed-serif text-2xl underline decoration-ed-paper-muted/40 underline-offset-8 transition-colors hover:decoration-ed-acid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid sm:text-3xl"
                    >
                      {cleanEmail}
                    </a>
                  </div>
                )}

                {cleanSecondary && (
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ed-paper-muted">
                      Secondary email
                    </p>
                    <a
                      href={`mailto:${cleanSecondary}`}
                      className="mt-2 inline-flex min-h-[44px] items-center break-all text-sm text-ed-paper-muted underline decoration-ed-hairline-dark underline-offset-4 hover:text-ed-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
                    >
                      {cleanSecondary}
                    </a>
                  </div>
                )}

                <div className="border-t border-ed-hairline-dark pt-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ed-paper-muted">
                    Working across
                  </p>
                  <p className="mt-2 text-sm text-ed-paper">
                    {blurb.location.trim()}
                  </p>
                </div>

                {socialLinks.length > 0 && (
                  <div className="border-t border-ed-hairline-dark pt-6">
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ed-paper-muted">
                      Elsewhere
                    </p>
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                      {socialLinks.map((link) => (
                        <a
                          key={link.label}
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${link.label} (opens in a new tab)`}
                          className="inline-flex min-h-[44px] items-center gap-1 text-sm text-ed-paper-muted underline decoration-ed-hairline-dark underline-offset-4 hover:text-ed-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
                        >
                          {link.label} ↗
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="bg-ed-stone px-4 py-16 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
            <div className="mx-auto max-w-[760px]">
              <EditorialContactForm
                initialService={params.service}
                initialProject={params.project}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
