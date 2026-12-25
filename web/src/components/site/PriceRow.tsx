import Link from "@/components/IntentLink";

/**
 * Today's prices in one line: a small button for each year of a model, or each model of a make. It answers "how much
 * is a 2018 Highlander?" before a buyer scrolls through the cars. On a phone the line slides; from a tablet up it wraps.
 *
 * The space between a label and its price is for search engines. It cannot be seen here, but they do not know that our
 * styling puts the two on lines of their own, and read "2018₦35M".
 */
export function PriceRow({ title, items }: { title: string; items: { label: string; price: string; href: string }[] }) {
  return (
    <div>
      <h2 className="font-sans text-lg font-semibold tracking-normal text-text-primary">{title}</h2>
      <ul className="-mx-5 mt-4 flex gap-2 overflow-x-auto scroll-px-5 px-5 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
        {items.map((it) => (
          <li key={it.href} className="shrink-0">
            <Link
              href={it.href}
              className="flex min-h-14 flex-col justify-center rounded-2xl border border-border-default bg-surface-1 px-4 py-2 transition-colors hover:border-green-500/40"
            >
              <span className="text-sm text-text-muted">{it.label}</span>{" "}
              <span className="figures whitespace-nowrap text-base font-semibold text-text-primary">{it.price}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
