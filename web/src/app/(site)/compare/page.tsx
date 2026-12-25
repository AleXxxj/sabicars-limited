import type { Metadata } from "next";
import Link from "@/components/IntentLink";
import { ArrowRight } from "lucide-react";
import { ComparePicker } from "@/components/compare/ComparePicker";
import { PageIntro } from "@/components/site/PageIntro";
import type { ComparisonLink } from "@/lib/compare";
import { comparisonPairs } from "@/lib/repositories/comparisons";
import { listedVehicles } from "@/lib/repositories/vehicles";
import { pageAddress } from "@/lib/site";
import { BODY_LABEL, priceLabel, vehicleTitle } from "@/lib/vehicle";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Compare cars side by side: price, year and features",
  description:
    "Put any two of our cars side by side: price, Drive Plan deposit, year, mileage, engine, seats and features. Then see which one suits you.",
  ...pageAddress("/compare"),
};

/** How many comparisons of one kind of car show before "See more": the list runs to more than a hundred. */
const SHOWN = 8;

function Rows({ links }: { links: ComparisonLink[] }) {
  return (
    <ul className="mt-3 grid gap-2">
      {links.map((p) => (
        <li key={p.path}>
          <Link
            href={p.path}
            className="group/row flex min-h-12 items-center justify-between gap-3 border-b border-border-subtle py-2 text-text-primary hover:text-green-200"
          >
            {p.title}
            <ArrowRight aria-hidden size={16} className="shrink-0 text-green-300 transition-transform group-hover/row:translate-x-1" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function CompareIndex() {
  const [stock, pairs] = await Promise.all([listedVehicles(), comparisonPairs()]);
  const cars = stock.map((v) => ({
    slug: v.slug,
    title: vehicleTitle(v),
    price: priceLabel(v),
    body: v.body ? BODY_LABEL[v.body] : "Other",
  }));
  const groups = [...new Set(pairs.map((p) => p.body))].map((name) => {
    const all = pairs.filter((p) => p.body === name);
    // One or two left over are shown with the rest: a fold must hide enough to be worth a tap.
    const shown = all.length > SHOWN + 2 ? SHOWN : all.length;
    return { name, first: all.slice(0, shown), more: all.slice(shown) };
  });

  return (
    <>
      <PageIntro eyebrow="Compare" title="Two cars. One honest answer.">
        Pick any two or three cars in the showroom and see them side by side: price, what you would put down on the Drive Plan, age,
        mileage, engine, seats and features — and which one suits you.
      </PageIntro>

      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-14 md:px-10 md:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div>
          <h2 className="kicker">Choose your own</h2>
          <div className="mt-6">
            <ComparePicker cars={cars} />
          </div>
        </div>
        <div>
          <h2 className="kicker">Popular comparisons</h2>
          <div className="mt-6 grid gap-8">
            {groups.map((g) => (
              <div key={g.name}>
                <h3 className="text-sm font-semibold text-text-muted">{g.name}</h3>
                <Rows links={g.first} />
                {g.more.length > 0 && (
                  <details className="group mt-2 [&_summary::-webkit-details-marker]:hidden">
                    <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 font-semibold text-green-300 hover:text-green-200">
                      <span className="group-open:hidden">See more {g.name === "SUV" ? g.name : g.name.toLowerCase()} comparisons</span>
                      <span className="hidden group-open:inline">See fewer</span>
                      <span aria-hidden className="transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <Rows links={g.more} />
                  </details>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
