import { getSiteContent } from "@/lib/server/siteContent";
import { ContactForm } from "./ContactForm";
import { Barcode } from "@/components/ui/Barcode";
import { TapeStrip } from "@/components/ui/TapeStrip";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact — NEOSTUDIO",
  description: "Initiate a commission with NEOSTUDIO. Direct async dispatch.",
};

export default async function ContactPage() {
  const blurb = await getSiteContent("contact.blurb");

  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Header Banner */}
      <section className="border-b-3 border-ink px-4 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-muted block mb-2">
                {"//"} COMMISSION INITIATION
              </span>
              <h1 className="font-display text-4xl sm:text-7xl lg:text-8xl font-black uppercase tracking-tight text-ink">
                START A PROJECT
              </h1>
              <p className="mt-2 font-mono text-xs sm:text-sm text-muted uppercase tracking-wider max-w-xl">
                TELL US WHAT YOU WANT TO CREATE. WE WILL ASSESS CAPACITY AND ARCHITECT A PROPOSAL WITHIN 24 HOURS.
              </p>
            </div>

            <div className="hidden sm:block">
              <Barcode height={36} width={160} />
            </div>
          </div>
        </div>
      </section>

      {/* Main Form & Studio Details Grid */}
      <section className="px-4 py-12 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-[1440px]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Contact Form (Cols 1-7) */}
            <div className="lg:col-span-7">
              <ContactForm />
            </div>

            {/* Studio Blurb Sidebar (Cols 8-12) */}
            <div className="lg:col-span-5 space-y-8">
              {/* Studio Coordinates Card */}
              <div className="relative border-3 border-ink bg-paper p-6 sm:p-8 shadow-[6px_6px_0_0_var(--color-ink)]">
                <div className="absolute -top-3 -right-6 z-10">
                  <TapeStrip rotation={-12} width={90} />
                </div>

                <span className="font-mono text-xs font-bold uppercase tracking-widest text-muted block mb-3">
                  {"//"} STUDIO DIRECTORY
                </span>

                <div className="space-y-4 font-mono text-xs">
                  <div className="border-b border-ink/20 pb-3">
                    <span className="text-muted block text-[10px] uppercase">
                      PRIMARY DISPATCH EMAIL
                    </span>
                    <a
                      href={`mailto:${blurb.email}`}
                      className="font-bold text-electric hover:underline text-sm break-all"
                    >
                      {blurb.email}
                    </a>
                  </div>

                  {blurb.secondaryEmail && (
                    <div className="border-b border-ink/20 pb-3">
                      <span className="text-muted block text-[10px] uppercase">
                        SECONDARY DISPATCH EMAIL
                      </span>
                      <a
                        href={`mailto:${blurb.secondaryEmail}`}
                        className="font-bold text-electric hover:underline text-sm break-all"
                      >
                        {blurb.secondaryEmail}
                      </a>
                    </div>
                  )}

                  <div className="border-b border-ink/20 pb-3">
                    <span className="text-muted block text-[10px] uppercase">
                      CORE OPERATIONAL HUBS
                    </span>
                    <span className="font-bold text-ink uppercase">
                      {blurb.location}
                    </span>
                  </div>

                  <div>
                    <span className="text-muted block text-[10px] uppercase mb-2">
                      COMMUNICATION CHANNELS
                    </span>
                    <div className="flex flex-wrap gap-3">
                      {blurb.twitter && (
                        <a
                          href={`https://x.com/${blurb.twitter.replace("@", "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="border border-ink bg-paper-dark px-2.5 py-1 font-bold text-ink hover:bg-acid transition-colors uppercase"
                        >
                          TWITTER / X ↗
                        </a>
                      )}
                      {blurb.telegram && (
                        <a
                          href={`https://t.me/${blurb.telegram.replace("@", "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="border border-ink bg-paper-dark px-2.5 py-1 font-bold text-ink hover:bg-acid transition-colors uppercase"
                        >
                          TELEGRAM ↗
                        </a>
                      )}
                      {blurb.github && (
                        <a
                          href={`https://github.com/${blurb.github}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="border border-ink bg-paper-dark px-2.5 py-1 font-bold text-ink hover:bg-acid transition-colors uppercase"
                        >
                          GITHUB ↗
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Workflow Philosophy Callout */}
              <div className="border-3 border-ink bg-ink text-paper p-6 sm:p-8 shadow-[6px_6px_0_0_var(--color-ink)]">
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-acid block mb-2">
                  {"//"} OPERATIONAL PROTOCOL
                </span>
                <h2 className="font-display text-xl sm:text-2xl font-black uppercase text-paper tracking-tight">
                  ASYNC BY DEFAULT. ZERO FLUFF.
                </h2>
                <p className="mt-3 font-mono text-xs text-paper/70 leading-relaxed uppercase">
                  WE DO NOT CONDUCT ENDLESS KICKOFF MEETINGS. WE REVIEW YOUR WRITTEN BRIEF, CLARIFY SPECIFICATIONS IN CODE AND DIAGRAMS, AND DELIVER TANGIBLE DEPLOYMENTS RAPIDLY.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
