interface ProcessLedgerProps {
  items: readonly {
    id: string;
    title: string;
    description: string;
  }[];
  dark?: boolean;
}

export function ProcessLedger({ items, dark = false }: ProcessLedgerProps) {
  const hairline = dark ? "border-ed-hairline-dark" : "border-ed-hairline-light";
  const strong = dark ? "text-ed-paper" : "text-ed-ink";
  const muted = dark ? "text-ed-paper-muted" : "text-ed-ink-muted";

  return (
    <ol className={strong}>
      {items.map((item, index) => (
        <li
          key={item.id}
          className={`grid gap-3 border-t ${hairline} py-8 last:border-b md:grid-cols-[5rem_minmax(12rem,0.8fr)_minmax(0,1.5fr)] md:items-baseline md:gap-8`}
        >
          <span
            aria-hidden="true"
            className={`font-mono text-[11px] tabular-nums tracking-[0.14em] ${muted}`}
          >
            {String(index + 1).padStart(2, "0")}
          </span>
          <h3 className={`font-ed-serif text-2xl leading-tight ${strong}`}>
            {item.title}
          </h3>
          <p className={`max-w-[62ch] leading-relaxed ${muted}`}>
            {item.description}
          </p>
        </li>
      ))}
    </ol>
  );
}
