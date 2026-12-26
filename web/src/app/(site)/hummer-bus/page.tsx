import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "@/components/IntentLink";
import { ArrowRight, BadgeCheck, Eye, Truck, Wallet } from "lucide-react";
import { ScrollReveal } from "@/components/ScrollReveal";
import { PageIntro } from "@/components/site/PageIntro";
import { ButtonLink } from "@/components/ui/Button";
import { VehicleCard } from "@/components/VehicleCard";
import { sharePhoto } from "@/lib/media";
import { formatNaira } from "@/lib/money";
import { hummerBuses } from "@/lib/repositories/vehicles";
import { breadcrumbJsonLd, itemListJsonLd, jsonLdScript, mainPhotoJsonLd } from "@/lib/seo/structured-data";
import { HUMMER_TITLE, hummerDescription, hummerPrices, priceSpan } from "@/lib/seo/titles";
import { pageAddress } from "@/lib/site";
import { depositMinorFor } from "@/lib/drive-plan";
import { vehicleTitle } from "@/lib/vehicle";

export const revalidate = 300;

/** The photo that stands for the page: the first bus that has one. The Hummers come before the older Hiaces, newest first. */
const mainPhoto = (buses: Awaited<ReturnType<typeof hummerBuses>>) => buses.find((b) => b.cover)?.cover?.url ?? null;

export async function generateMetadata(): Promise<Metadata> {
  const buses = await hummerBuses();
  return {
    title: HUMMER_TITLE,
    description: hummerDescription(hummerPrices(buses)),
    ...pageAddress("/hummer-bus", { images: sharePhoto(mainPhoto(buses), "Toyota Hiace Hummer bus for sale in Lagos") }),
  };
}

/** What separates the three, as our guide and our answer on /ask have it. The names are the market's, not Toyota's. */
const TYPES: Record<1 | 2 | 3, string> = {
  1: "The lower roof and a 2.0 petrol engine. Usually 16 seats.",
  2: "A taller roof and a stronger 2.7 petrol engine. Usually 18 seats.",
  3: "The highest roof and the longest cabin, with the same 2.7 engine. Usually 18 seats.",
};

const WHY = [
  { icon: BadgeCheck, title: "What Sabicars is known for", text: "Hummer buses are Sabicars’ speciality — the vehicle the business built its name on." },
  { icon: Eye, title: "See it before you pay", text: "Every bus here is in stock. Walk in, sit in it, start it, and inspect it before any money moves." },
  { icon: Truck, title: "One bus or many", text: "Staff transport, schools, churches, hotels, routes: one written quote and one team, however many you need." },
  { icon: Wallet, title: "Pay 40%", text: "Pay 40% of the price on a bus from 2010 or newer, or 50% on a 2008 or 2009 bus. A loan through Autochek, our finance partner, covers the rest if its lender approves you." },
];

/**
 * The Hummer bus: the big Toyota Hiace, Sabicars' signature vehicle.
 *
 * Its one job: be the page Nigeria finds when it searches for a Hummer bus,
 * and turn that search into a viewing, a Drive Plan application or a price
 * for several buses. The name is spelt the way the market searches ("Hummer").
 *
 * What people ask Google next is "how much?" and "which one?", so the prices of
 * Hummer 1, 2 and 3 come before the buses themselves, read from today's stock.
 */
export default async function HummerBusPage() {
  const buses = await hummerBuses();
  const hummers = buses.filter((b) => /hum+er/i.test(b.model));
  // Prices quoted for the Hummers themselves; the older short Hiace would understate them.
  const priced = (hummers.length ? hummers : buses).filter((b) => b.priceMinor).sort((a, b) => a.priceMinor! - b.priceMinor!);
  const cover = mainPhoto(buses);
  const from = priced[0]?.priceMinor ?? null;
  // Each bus at its own deposit tier; a pre-2008 bus is cash only and does not set the figure.
  const depositFrom = priced.map((b) => depositMinorFor(b.priceMinor, b.year)).filter((d): d is number => d !== null).sort((a, b) => a - b)[0] ?? null;
  // The newest model on offer rather than a head count: a small number in stock reads as little choice.
  const years = (hummers.length ? hummers : buses).map((b) => b.year);
  const newest = years.length ? String(Math.max(...years)) : "—";
  const types = hummerPrices(buses);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript([
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Cars for sale", path: "/vehicles" },
              { name: "Hummer buses", path: "/hummer-bus" },
            ]),
            itemListJsonLd("Toyota Hiace Hummer buses for sale in Lagos", buses.map((b) => ({ name: vehicleTitle(b), path: `/vehicles/${b.slug}` }))),
            ...mainPhotoJsonLd("/hummer-bus", cover),
          ]),
        }}
      />
      <PageIntro eyebrow="The Hummer bus specialists" title="The Toyota Hiace Hummer bus." imageUrl={cover}>
        <p>
          The big Hiace that Nigeria calls the Hummer bus, for staff transport, schools, churches, hotels and commercial routes.
          Sabicars keeps them in stock, sells one or several at once, and puts them on the 40% Drive Plan.
        </p>
      </PageIntro>

      <section aria-label="At a glance" className="relative z-10 -mt-10 md:-mt-14">
        <dl className="mx-auto grid max-w-7xl grid-cols-3 gap-3 px-5 md:gap-4 md:px-10">
          {[
            [newest, "Newest model in the showroom"],
            [from ? formatNaira(from, { compact: true }) : "—", "Starting price"],
            [depositFrom ? formatNaira(depositFrom, { compact: true }) : "—", "Lowest Drive Plan deposit"],
          ].map(([value, label]) => (
            // The label comes first in the page and is drawn under its figure, so it is written once. It was written twice,
            // once for screen readers, and Google printed both: "Starting price ₦24MStarting price".
            <div key={label} className="glass flex min-w-0 flex-col-reverse justify-end rounded-2xl p-3 min-[400px]:p-4 md:p-6">
              <dt className="mt-2 text-[0.8rem] leading-snug text-text-secondary">{label}</dt>
              {/* Three boxes across a phone are about 70px inside: the figure is sized from the screen so "₦9.6M" fits. */}
              <dd className="figures font-display text-[clamp(1.05rem,5.2vw,1.9rem)] leading-none md:text-[2.75rem]">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {types.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 pt-14 md:px-10 md:pt-20">
          <h2 className="text-display-3">Hummer bus price in Nigeria today</h2>
          <p className="mt-3 max-w-2xl text-text-secondary">Our own prices, for the buses we have now. Tap a year to see that bus.</p>
          <ul className="mt-8 grid grid-cols-1 gap-3 md:gap-4 lg:grid-cols-3">
            {types.map((t) => (
              <li key={t.type} className="surface-card flex flex-col p-5 md:p-6">
                {/* Sized from the screen, so "Hummer 2" and "₦30M to ₦36M" share a line on a 360px phone. A longer price drops under the name. */}
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 lg:block">
                  <h3 className="whitespace-nowrap font-sans text-lg font-semibold tracking-normal text-text-primary">{t.label}</h3>
                  <p className="figures whitespace-nowrap font-display text-[clamp(1.1rem,6.2vw,1.6rem)] leading-none text-text-primary lg:mt-3 lg:text-[2rem]">{priceSpan(t)}</p>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-text-secondary">{TYPES[t.type]}</p>
                <p className="mt-auto flex flex-wrap gap-2 pt-4">
                  {t.buses.map((b) => (
                    // The space keeps two years apart for search engines, which do not see that each is a button of its own.
                    <Fragment key={b.id}>
                      <Link
                        href={`/vehicles/${b.slug}`}
                        aria-label={`${b.year} Toyota Hiace ${t.label}, ${formatNaira(b.priceMinor!)}`}
                        className="figures inline-flex min-h-11 items-center rounded-full border border-border-default px-4 text-sm font-semibold text-text-primary transition-colors hover:border-green-500/40 hover:text-green-200"
                      >
                        {b.year}
                      </Link>{" "}
                    </Fragment>
                  ))}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-text-muted">
            <Link href="/ask/what-is-a-toyota-hiace-hummer-bus" className="font-semibold text-green-300 underline-offset-4 hover:underline">
              What is a Hummer bus?
            </Link>
          </p>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-5 py-16 md:px-10 md:py-24">
        <ScrollReveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="kicker">In stock now</p>
            <h2 className="mt-4 text-display-2">Every Hummer in the showroom.</h2>
          </div>
          <ButtonLink href="/find?want=Toyota+Hiace+Hummer+bus" variant="quiet">
            Want a particular year? Tell us
          </ButtonLink>
        </ScrollReveal>
        {buses.length ? (
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {buses.map((v, i) => (
              <ScrollReveal key={v.id} delay={(i % 3) * 80}>
                <VehicleCard vehicle={v} href={`/vehicles/${v.slug}`} />
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <div className="surface-card mt-12 p-8 text-center">
            <p className="text-lg text-text-primary">Every Hummer bus has just been sold.</p>
            <p className="mt-2 text-text-secondary">Request one and we will tell you as soon as the next one arrives.</p>
            <ButtonLink href="/find?want=Toyota+Hiace+Hummer+bus" className="mt-6">
              Request a Hummer bus
            </ButtonLink>
          </div>
        )}
      </section>

      <section className="border-t border-white/[0.06] bg-[linear-gradient(180deg,var(--surface-1),transparent)]">
        <div className="mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-28">
          <ScrollReveal className="max-w-2xl">
            <p className="kicker">Why buy it here</p>
            <h2 className="mt-4 text-display-2">The home of the Hummer bus.</h2>
          </ScrollReveal>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map(({ icon: Icon, title, text }, i) => (
              <ScrollReveal as="li" key={title} delay={i * 80} className="surface-card p-6">
                <span className="inline-flex size-11 items-center justify-center rounded-xl border border-green-500/25 bg-green-500/10 text-green-300">
                  <Icon aria-hidden size={20} strokeWidth={1.75} />
                </span>
                <p className="mt-4 text-[1.1rem] font-semibold text-text-primary">{title}</p>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">{text}</p>
              </ScrollReveal>
            ))}
          </ul>
          <div className="mt-12 flex flex-wrap gap-3">
            <ButtonLink href="/fleet#quote" size="lg">
              Get a price for several buses
            </ButtonLink>
            <ButtonLink href="/drive-plan" size="lg" variant="secondary">
              How the Drive Plan works
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* Buying one for the first time? The guide answers what buyers ask before they call. */}
      <section className="border-t border-white/[0.06]">
        <div className="mx-auto max-w-7xl px-5 py-16 md:px-10 md:py-20">
          <Link href="/blog/toyota-hiace-hummer-bus-buyers-guide" className="surface-card group flex flex-wrap items-center justify-between gap-6 p-6 md:p-10">
            <span className="max-w-2xl">
              <span className="kicker">Buying guide</span>{" "}
              <span className="mt-3 block font-display text-[1.9rem] leading-tight text-text-primary group-hover:text-green-100 md:text-[2.3rem]">
                How to tell a good Hummer bus from a tired one — before you pay a kobo.
              </span>{" "}
              <span className="mt-2 block text-text-secondary">Six places to look, the papers to ask for, and whether it will pay for itself on your route.</span>
            </span>{" "}
            <span className="inline-flex items-center gap-2 font-semibold text-green-300 group-hover:text-green-200">
              Read the guide <ArrowRight aria-hidden size={18} className="transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        </div>
      </section>
    </>
  );
}
