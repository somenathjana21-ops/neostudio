interface QuoteLedgerItem {
  quote: string;
  author: string;
  role: string;
  company: string;
}

interface QuoteLedgerProps {
  /** Testimonials from site content `home.testimonials`. */
  items: QuoteLedgerItem[];
  /** Show the section eyebrow label above the ledger (default: true). */
  showEyebrow?: boolean;
}

/** Hairline quote ledger — one row per testimonial, nothing more. */
export function QuoteLedger({ items, showEyebrow = true }: QuoteLedgerProps) {
  if (items.length === 0) return null;

  return (
    <section className="bg-ed-paper text-ed-ink" aria-label="Client words">
      <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-8 sm:py-28">
        {showEyebrow && (
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted">
            Client words
          </p>
        )}
        <ol className={`${showEyebrow ? "mt-10 " : ""}border-t border-ed-hairline-light`}>
          {items.map((item, i) => (
            <li
              key={`${item.author}-${i}`}
              className="border-b border-ed-hairline-light py-10 lg:grid lg:grid-cols-12 lg:gap-8"
            >
              <blockquote className="lg:col-span-8">
                <p className="max-w-[46ch] font-ed-serif text-[clamp(1.375rem,2.4vw,2.125rem)] leading-[1.3]">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </blockquote>
              <footer className="mt-4 lg:col-span-4 lg:mt-0 lg:text-right">
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink">
                  {item.author}
                </div>
                <div className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted">
                  {[item.role, item.company].filter(Boolean).join(" · ")}
                </div>
              </footer>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}