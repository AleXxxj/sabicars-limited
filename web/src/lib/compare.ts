import { comparePath } from "@/lib/assistant/parts";
import { formatNaira } from "@/lib/money";
import type { VehicleWithCover } from "@/lib/repositories/vehicles";
import { depositMinorFor } from "@/lib/drive-plan";
import { modelFamily } from "@/lib/seo/search-terms";
import { compareName, isTwinComparison, namesInSentence, sameModel } from "@/lib/seo/titles";
import { BODY_LABEL, DRIVETRAIN_LABEL } from "@/lib/vehicle";

/**
 * Side-by-side comparisons: one page for every pair (or three) of cars.
 *
 * Ask Sabicars links to them, and every vehicle page links to comparisons
 * with its closest rivals — so search engines find a page for "Highlander vs
 * Ford Edge" that Sabicars can actually sell, with the verdict worked out from
 * the recorded facts rather than written by hand.
 *
 * Plain functions, no database (repositories/comparisons.ts reads the stock),
 * so scripts/verify-search-copy.ts can read every sentence they write.
 */

/** "/compare/a-vs-b" → ["a", "b"]; null when the address is not a comparison. */
export function slugsFromPair(pair: string): string[] | null {
  const slugs = pair.split("-vs-");
  if (slugs.length < 2 || slugs.length > 3) return null;
  if (!slugs.every((s) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s))) return null;
  if (new Set(slugs).size !== slugs.length) return null;
  return slugs;
}

/** What to call each car in a sentence: "the Highlander", or "the 2015" beside "the 2018" when both are Highlanders. */
function naming(cars: VehicleWithCover[]): (v: VehicleWithCover) => string {
  const names = namesInSentence(cars);
  return (v) => names[cars.findIndex((c) => c.id === v.id)];
}
/** Each car's own Drive Plan deposit; null when Autochek would not finance it (lib/drive-plan.ts). */
const deposit = (v: VehicleWithCover) => depositMinorFor(v.priceMinor, v.year);

/** Millions, as buyers say them: "₦5.5m". */
function millions(minor: number): string {
  const m = minor / 100 / 1_000_000;
  return `₦${m >= 10 ? Math.round(m) : Number(m.toFixed(1))}m`;
}

function joinNames(vs: VehicleWithCover[]): string {
  const names = vs.map(naming(vs));
  return names.length === 2 ? `${names[0]} and ${names[1]}` : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

/** The facts that separate the cars, in plain sentences — only from what is recorded. */
export function differences(cars: VehicleWithCover[]): string[] {
  const out: string[] = [];
  const short = naming(cars);
  const priced = cars.filter((c) => c.priceMinor);
  if (priced.length === cars.length) {
    const sorted = [...priced].sort((a, b) => a.priceMinor! - b.priceMinor!);
    const [low, high] = [sorted[0], sorted.at(-1)!];
    const gap = high.priceMinor! - low.priceMinor!;
    const [dLow, dHigh] = [deposit(low), deposit(high)];
    if (gap > 0)
      out.push(
        `${cap(short(low))} is ${millions(gap)} cheaper than ${short(high)}${
          dLow !== null && dHigh !== null && dHigh > dLow ? `. That is ${formatNaira(dHigh - dLow)} less to put down on the Drive Plan` : ""
        }.`,
      );
    else out.push(`They are the same price: ${formatNaira(low.priceMinor!)}.`);
  }
  const years = [...cars].sort((a, b) => b.year - a.year);
  const yearGap = years[0].year - years.at(-1)!.year;
  if (yearGap > 0)
    out.push(
      `${cap(short(years[0]))} is ${yearGap} year${yearGap === 1 ? "" : "s"} newer than ${short(years.at(-1)!)}${/\d{4}/.test(short(years[0])) ? "" : `: a ${years[0].year}, not a ${years.at(-1)!.year}`}.`,
    );
  else out.push(`${cars.length === 2 ? "Both" : "All"} are ${years[0].year} models.`);

  const withKm = cars.filter((c) => c.mileageKm);
  if (withKm.length === cars.length) {
    const km = [...withKm].sort((a, b) => a.mileageKm! - b.mileageKm!);
    if (km.at(-1)!.mileageKm! - km[0].mileageKm! >= 5000)
      out.push(
        `${cap(short(km[0]))} has covered the least: ${km[0].mileageKm!.toLocaleString("en-NG")} km, against ${km.at(-1)!.mileageKm!.toLocaleString("en-NG")} km.`,
      );
  }
  const withSeats = cars.filter((c) => c.seats);
  if (withSeats.length === cars.length && new Set(withSeats.map((c) => c.seats)).size > 1) {
    const bySeats = [...cars].sort((a, b) => b.seats! - a.seats!).map((c) => `${short(c)} seats ${c.seats}`);
    out.push(`${cap(bySeats.slice(0, -1).join(", "))} and ${bySeats.at(-1)}.`);
  }
  const same = (f: (c: VehicleWithCover) => string | null) => {
    const vals = cars.map(f);
    return vals.every((v) => v && v === vals[0]) ? vals[0] : null;
  };
  const shared = [
    same((c) => (c.drivetrain ? DRIVETRAIN_LABEL[c.drivetrain] : null)),
    same((c) => c.fuel),
    same((c) => (c.transmission === "automatic" ? "automatic" : c.transmission === "manual" ? "manual" : null)),
  ].filter(Boolean);
  if (shared.length) out.push(`${cars.length === 2 ? "Both" : "All"} are ${shared.join(", ")}.`);
  return out;
}

/** Who each car suits, from where it wins. */
export function suits(cars: VehicleWithCover[]): { car: VehicleWithCover; reasons: string[] }[] {
  const best = <T>(pick: (c: VehicleWithCover) => T | null, better: (a: T, b: T) => boolean) => {
    const stated = cars.filter((c) => pick(c) !== null);
    if (stated.length < 2) return null;
    const top = stated.reduce((a, b) => (better(pick(b)!, pick(a)!) ? b : a));
    return stated.filter((c) => pick(c) === pick(top)).length === 1 ? top : null;
  };
  const cheapest = best(
    (c) => c.priceMinor,
    (a, b) => a < b,
  );
  const newest = best(
    (c) => c.year,
    (a, b) => a > b,
  );
  const leastKm = best(
    (c) => c.mileageKm,
    (a, b) => a < b,
  );
  const mostSeats = best(
    (c) => c.seats,
    (a, b) => a > b,
  );
  const mostPower = best(
    (c) => c.horsepower,
    (a, b) => a > b,
  );
  return cars.map((car) => ({
    car,
    reasons: [
      cheapest === car ? "the budget matters most" : null,
      newest === car ? "you want the newer car" : null,
      leastKm === car ? "low mileage matters to you" : null,
      mostSeats === car ? "you carry more people" : null,
      mostPower === car ? "you want the most power" : null,
      car.segment === "luxury" && cars.some((c) => c.segment !== "luxury") ? "you want the premium badge" : null,
    ].filter((r): r is string => Boolean(r)),
  }));
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function compareSummary(cars: VehicleWithCover[]): string {
  return `${cap(joinNames(cars))} side by side: price, Drive Plan deposit, estimated monthly repayment, age, mileage, engine and seats, and which one suits you.`;
}

export interface ComparisonLink {
  path: string;
  title: string;
  body: string;
  slugs: string[];
}

/** "Toyota Highlander", whatever its trim. */
const familyOf = (v: VehicleWithCover) => `${v.make} ${modelFamily(v.make, v.model)}`;

/**
 * One model in two of its years is worth comparing while a buyer would weigh one against the other: a few years apart,
 * or, however many, when they cost about the same (the 2007 and the 2014 Hummer 1 on the same day, at ₦24M each).
 */
const YEARS_APART = 4;
const SAME_MONEY = 0.05;

/**
 * One model, two years: "2015 vs 2018 highlander" is what Nigerian buyers type, and the page of ours that Google showed
 * most of all the comparisons (143 times in the four weeks to 23 December 2026), when only a car's own page led to it.
 * One car stands for each year, the plainest listing of it, so a page keeps its address while its cars are on sale.
 * The models with the most years come first, and of each the two closest in price: the same money for an older or a newer one.
 */
function yearPairs(stock: VehicleWithCover[]): [VehicleWithCover, VehicleWithCover][] {
  const families = new Map<string, Map<number, VehicleWithCover>>();
  for (const v of stock) {
    const key = familyOf(v);
    const years = families.get(key) ?? new Map<number, VehicleWithCover>();
    const kept = years.get(v.year);
    if (!kept || v.model.length < kept.model.length || (v.model.length === kept.model.length && v.slug < kept.slug)) years.set(v.year, v);
    families.set(key, years);
  }
  const gap = ([a, b]: [VehicleWithCover, VehicleWithCover]) => Math.abs(a.priceMinor! - b.priceMinor!);
  const near = (a: VehicleWithCover, b: VehicleWithCover) => b.year - a.year <= YEARS_APART || gap([a, b]) <= SAME_MONEY * a.priceMinor!;
  return [...families.values()]
    .sort((a, b) => b.size - a.size)
    .flatMap((byYear) => {
      const cars = [...byYear.values()].sort((a, b) => a.year - b.year);
      return cars
        .flatMap((a, i) => cars.slice(i + 1).flatMap((b, j) => (j === 0 || near(a, b) ? [[a, b] as [VehicleWithCover, VehicleWithCover]] : [])))
        .sort((x, y) => gap(x) - gap(y));
    });
}

/**
 * The comparisons worth a page: one model in two of its years first, then each car against its two closest rivals of
 * the same body, by price. Deduplicated, so a pair appears once. Never the same car from the same year twice.
 *
 * In turns: one row for every two models, then a second for each, and so on, so the first few show the whole choice.
 */
export function comparisonLinks(listed: VehicleWithCover[]): ComparisonLink[] {
  const stock = listed.filter((v) => v.priceMinor && v.body);
  const seen = new Map<string, ComparisonLink>();
  const turns = new Map<string, number>();
  const turnOf = new Map<string, number>();
  const add = (v: VehicleWithCover, r: VehicleWithCover) => {
    const path = comparePath([v.slug, r.slug]);
    if (seen.has(path) || isTwinComparison([v, r])) return;
    // In the order of the address, as the page itself has them, so a link reads like the page it opens.
    const pair = [v, r].sort((x, y) => (x.slug < y.slug ? -1 : 1));
    const models = pair.map(familyOf).sort().join(" and ");
    turnOf.set(path, turns.get(models) ?? 0);
    turns.set(models, (turns.get(models) ?? 0) + 1);
    seen.set(path, { path, title: compareName(pair), body: v.body ? BODY_LABEL[v.body] : "Other", slugs: pair.map((c) => c.slug) });
  };
  for (const [a, b] of yearPairs(stock)) add(a, b);
  for (const v of stock) {
    const rivals = stock
      .filter((o) => o.id !== v.id && o.body === v.body && !sameModel([o, v]))
      .sort((a, b) => Math.abs(a.priceMinor! - v.priceMinor!) - Math.abs(b.priceMinor! - v.priceMinor!))
      .slice(0, 2);
    for (const r of rivals) add(v, r);
  }
  // Two of the same car each have a row beside the same rival: the prices say which row is which.
  const links = [...seen.values()].sort((a, b) => turnOf.get(a.path)! - turnOf.get(b.path)!);
  const price = new Map(stock.map((v) => [v.slug, formatNaira(v.priceMinor!, { compact: true })]));
  const alike = (title: string) => links.filter((l) => l.title === title).length > 1;
  return links.map((l) => (alike(l.title) ? { ...l, title: `${l.title}: ${l.slugs.map((s) => price.get(s)).join(" and ")}` } : l));
}
