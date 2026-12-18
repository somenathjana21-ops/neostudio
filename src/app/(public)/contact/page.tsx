import { getSiteContent } from "@/lib/server/siteContent";
import { EditorialContactForm } from "@/components/editorial/EditorialContactForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Start a project — NEOSTUDIO",
  description:
    "Send NEOSTUDIO the brief, the deadline, and the outcome that matters.",
};

function cleanHandle(value: string): string {
  return value.replace(/^@/, "").replace(/[^a-zA-Z0-9_.-]/g, "");
}

export default async function ContactPage() {
  const [blurb, header] = await Promise.all([
    getSiteContent("contact.blurb"),
    getSiteContent("site.header"),
  ]);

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
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-paper-muted">
                New commissions
              </p>
              <h1 className="mt-5 max-w-[10ch] font-ed-serif text-[clamp(3.25rem,7vw,6.75rem)] leading-[0.94]">
                Bring us the <em className="italic">hard</em> brief.
              </h1>
              <p className="mt-7 max-w-[42ch] text-base leading-relaxed text-ed-paper-muted sm:text-lg">
                Name the problem, the deadline, and what success must look like.
                A senior member of the collective reads every brief.
              </p>

              <div className="mt-10 flex items-center gap-3 border-t border-ed-hairline-dark pt-5 font-mono text-[11px] uppercase tracking-[0.14em] text-ed-paper">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-ed-acid" />
                {header.badgeText}
              </div>

              <div className="mt-10 space-y-7">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ed-paper-muted">
                    Primary email
                  </p>
                  <a
                    href={`mailto:${blurb.email}`}
                    className="mt-2 inline-flex min-h-[44px] items-center break-all font-ed-serif text-2xl underline decoration-ed-paper-muted/40 underline-offset-8 transition-colors hover:decoration-ed-acid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid sm:text-3xl"
                  >
                    {blurb.email}
                  </a>
                </div>

                {blurb.secondaryEmail && (
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ed-paper-muted">
                      Secondary email
                    </p>
                    <a
                      href={`mailto:${blurb.secondaryEmail}`}
                      className="mt-2 inline-flex min-h-[44px] items-center break-all text-sm text-ed-paper-muted underline decoration-ed-hairline-dark underline-offset-4 hover:text-ed-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-acid"
                    >
                      {blurb.secondaryEmail}
                    </a>
                  </div>
                )}

                <div className="border-t border-ed-hairline-dark pt-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ed-paper-muted">
                    Working across
                  </p>
                  <p className="mt-2 text-sm text-ed-paper">{blurb.location}</p>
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

          <div className="px-4 py-16 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
            <div className="mx-auto max-w-[760px]">
              <EditorialContactForm />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
