import type { Metadata } from "next";
import Link from "@/components/IntentLink";
import { permanentRedirect } from "next/navigation";
import { ScrollReveal } from "@/components/ScrollReveal";
import { PageIntro } from "@/components/site/PageIntro";
import { PriceRow } from "@/components/site/PriceRow";
import { ButtonLink } from "@/components/ui/Button";
import { VehicleCard } from "@/components/VehicleCard";
import { GONE_ROBOTS, NotFoundScreen, PAGE_GONE } from "@/components/site/NotFoundScreen";
import { sharePhoto } from "@/lib/media";
import { formatNaira } from "@/lib/money";
import { searchTerms, vehiclesForTerm } from "@/lib/repositories/vehicles";
import { onlyModelOf, termHref } from "@/lib/seo/search-terms";
import { breadcrumbJsonLd, itemListJsonLd, jsonLdScript, mainPhotoJsonLd } from "@/lib/seo/structured-data";
import { priceFrom, pricesByYear, termDescription, termName, termTitle } from "@/lib/seo/titles";
import { OPEN_TO_SEARCH, pageAddress } from "@/lib/site";
import { depositMinorFor } from "@/lib/drive-plan";
import { vehicleTitle } from "@/lib/vehicle";

export const revalidate = 300;

type Props = { params: Promise<{ term: string }> };

export async function generateStaticParams() {
  return (await searchTerms()).map((t) => ({ term: t.slug }));
}

async function find(slug: string) {
  const all = await searchTerms();
  return { term: all.find((t) => t.slug === slug), all };
}

type TermStock = Awaited<ReturnType<typeof searchTerms>>[number];

/** The photo that stands for the page: its first car's that has one. */
const mainPhoto = (cars: Awaited<ReturnType<typeof vehiclesForTerm>>) => cars.find((c) => c.cover)?.cover?.url ?? null;

/** The models of a make on sale now, most cars first; none for a model's own page. */
const modelsOf = (term: TermStock, all: TermStock[]) => all.filter((t) => t.make === term.make && t.family && t.slug !== term.slug && t.inStock > 0);

/** Today's prices behind a term: a model's by year, a make's by model. */
async function pricesFor(term: TermStock, all: TermStock[]) {
  if (!term.family)
    return modelsOf(term, all).flatMap((t) => (t.fromMinor ? [{ label: t.family!, fromMinor: t.fromMinor, toMinor: t.inStock > 1 ? null : t.fromMinor, count: t.inStock, slug: t.slug }] : []));
  return pricesByYear(await vehiclesForTerm(term));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { term, all } = await find((await params).term);
  if (!term) return { title: "Page not found", robots: GONE_ROBOTS };
  const photo = mainPhoto(await vehiclesForTerm(term));
  return {
    title: termTitle(term),
    description: termDescription(term, await pricesFor(term, all)),
    // A make with one model on sale: its page and the model's say the same, so the model's is the one to list.
    ...pageAddress(termHref(onlyModelOf(term, all)?.slug ?? term.slug), { images: sharePhoto(photo, `${termName(term)} for sale in Lagos`) }),
    // A sold-out family keeps its page for people who search for it, but is not offered to search engines empty.
    robots: term.inStock ? OPEN_TO_SEARCH : { index: false, follow: true },
  };
}

/**
 * A search landing page: "Toyota Highlander for sale in Lagos", with what each year of it costs today.
 *
 * Its one job: be the result a buyer lands on when they search for a model
 * Sabicars stocks — and from there, a car page or a car request (/find).
 * One page per make and per model family, generated from the stock itself,
 * so a newly listed model gets its page without anyone writing it.
 */
export default async function TermPage({ params }: Props) {
  const slug = (await params).term;
  if (termHref(slug) !== `/buy/${slug}`) permanentRedirect(termHref(slug));
  const { term, all } = await find(slug);
  if (!term) return <NotFoundScreen {...PAGE_GONE} />;

  const cars = await vehiclesForTerm(term);
  const name = termName(term);
  const title = `${name} for sale in Lagos`;
  const prices = await pricesFor(term, all);
  const cover = mainPhoto(cars);
  // The lowest deposit among these cars, each at its own tier (lib/drive-plan.ts); none if every one is too old for the plan.
  const deposit = cars.map((c) => depositMinorFor(c.priceMinor, c.year)).filter((d): d is number => d !== null).sort((a, b) => a - b)[0] ?? null;
  // On a make's page the price line at the top has its models already; its foot names only what the line leaves out.
  const related = modelsOf(term, all).filter((t) => term.family || prices.length < 2 || !t.fromMinor);
  // "2018 Highlander" finds them in the search box; "2024 G-Class" would not, when the cars are called "AMG G 63".
  const searchable = Boolean(term.family?.toLowerCase().split(" ").every((w) => cars.every((c) => c.model.toLowerCase().includes(w))));
  // A car Sabicars sells but keeps elsewhere is never said to be in the showroom.
  const allHere = cars.every((c) => !c.heldOffsite);
  const makeTerm = all.find((t) => t.make === term.make && !t.family);
  const trail = [
    { name: "Home", path: "/" },
    { name: "Cars for sale", path: "/vehicles" },
    ...(term.family && makeTerm ? [{ name: term.make, path: termHref(makeTerm.slug) }] : []),
    { name: term.family ?? term.make, path: termHref(term.slug) },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript([
            breadcrumbJsonLd(trail),
            itemListJsonLd(title, cars.map((c) => ({ name: vehicleTitle(c), path: `/vehicles/${c.slug}` }))),
            ...mainPhotoJsonLd(termHref(term.slug), cover),
          ]),
        }}
      />
      <PageIntro eyebrow={term.inStock > 2 ? `${term.inStock} in stock · Lagos` : term.inStock ? "In stock · Lagos" : "For sale in Lagos"} title={title} imageUrl={cover}>
        <p>
          {term.inStock ? (
            <>
              {term.fromMinor ? (
                <>
                  {term.inStock > 1 ? "Prices today start from" : "The price today is"} {formatNaira(term.fromMinor)}
                  {deposit ? <>, or {term.inStock > 1 ? "from " : ""}{formatNaira(deposit)} down on the Drive Plan</> : null}.{" "}
                </>
              ) : null}
              {allHere
                ? term.inStock > 1
                  ? "They are in our showroom. See the photos, then come and inspect before you pay."
                  : "It is in our showroom. See the photos, then come and inspect before you pay."
                : "See the photos, then inspect before you pay."}
            </>
          ) : (
            <>None in stock this week. Tell us the year and the budget you want, and hear as soon as one arrives.</>
          )}
        </p>
      </PageIntro>

      <nav aria-label="Breadcrumb" className="mx-auto max-w-7xl px-5 pt-8 md:px-10">
        <ol className="flex flex-wrap items-center gap-x-2 text-sm text-text-muted">
          {trail.map((t, i) => (
            <li key={t.path} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden>›</span>}
              {i === trail.length - 1 ? (
                <span aria-current="page" className="text-text-secondary">
                  {t.name}
                </span>
              ) : (
                <Link href={t.path} className="hover:text-text-primary">
                  {t.name}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>

      <section className="mx-auto max-w-7xl px-5 py-10 md:px-10 md:py-14">
        {prices.length > 1 && (
          <div className="mb-10">
            <PriceRow
              title={`${term.label} prices in Nigeria, by ${term.family ? "year" : "model"}`}
              items={prices.map((l) => ({
                label: l.label,
                price: priceFrom(l),
                // One car behind the price: its page. Several: the list of just those.
                href: !term.family ? termHref(l.slug) : l.count > 1 && searchable ? `/vehicles?q=${encodeURIComponent(`${l.label} ${term.family}`)}` : `/vehicles/${l.slug}`,
              }))}
            />
          </div>
        )}
        {cars.length ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {cars.map((v, i) => (
              <ScrollReveal key={v.id} delay={(i % 3) * 80}>
                <VehicleCard vehicle={v} href={`/vehicles/${v.slug}`} priority={i < 3} />
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <div className="surface-card p-8 text-center">
            <p className="text-lg text-text-primary">No {term.label} in the showroom right now.</p>
            <p className="mt-2 text-text-secondary">Request one and we will tell you as soon as one arrives.</p>
          </div>
        )}

        <div className="surface-card mt-12 flex flex-wrap items-center justify-between gap-6 p-6 md:p-8">
          <div>
            <p className="text-lg font-semibold text-text-primary">Want a different year, colour or budget?</p>
            <p className="mt-1 text-text-secondary">Request one and hear as soon as a {term.family ? term.label : `${term.make}`} that fits arrives.</p>
          </div>
          <ButtonLink href={`/find?want=${encodeURIComponent(term.label)}`}>Request one</ButtonLink>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-white/[0.06]">
          <div className="mx-auto max-w-7xl px-5 py-12 md:px-10 md:py-16">
            <p className="kicker">{term.family ? `More ${term.make} for sale` : `${term.make} models in stock`}</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {related.map((t) => (
                <li key={t.slug}>
                  <Link
                    href={termHref(t.slug)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-default bg-surface-1 px-4 text-sm text-text-secondary transition-colors hover:border-green-500/40 hover:text-text-primary"
                  >
                    {t.label} {t.fromMinor && <span className="figures text-text-muted">{t.inStock > 1 ? "from " : ""}{formatNaira(t.fromMinor, { compact: true })}</span>}
                  </Link>
                </li>
              ))}
              {term.family && makeTerm && (
                <li>
                  <Link href={termHref(makeTerm.slug)} className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-green-300 hover:text-green-200">
                    All {term.make} →
                  </Link>
                </li>
              )}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
