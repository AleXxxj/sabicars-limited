import { formatNaira } from "@/lib/money";
import type { Term } from "@/lib/seo/search-terms";

/**
 * The words a search engine prints for a page (its title and the two lines under it), and the short price lists on the
 * pages people land on from a search.
 *
 * They follow what buyers typed into Google to find Sabicars, read in Search Console on 25 December 2026: "hummer bus",
 * "how much is hummer bus in nigeria", "highlander 2018", "2015 vs 2018 highlander", "cars for sale in lagos". Every
 * figure is the live price of a car on sale; nothing here is written by hand, so nothing goes out of date.
 *
 * Plain functions, no database: scripts/verify-search-copy.ts runs them over the whole stock.
 */

/** Google cuts a title at about 60 letters. The layout adds " · Sabicars" after it, which may be cut without loss. */
export const TITLE_ROOM = 60;
/** …and the lines under it at about 155. */
export const DESCRIPTION_ROOM = 160;

export interface Listing {
  year: number;
  make: string;
  model: string;
  priceMinor: number | null;
}

const short = (minor: number) => formatNaira(minor, { compact: true });
const nameOf = (c: Listing) => `${c.year} ${c.make} ${c.model}`;
/** Without what stands in brackets: a chassis code ("(C292)") says nothing to a buyer. "(Hummer 1)" stays. */
const plain = (name: string) => name.replace(/\s*\((?!hum+er)[^)]*\)/gi, "").trim();
const plainName = (c: Listing) => plain(nameOf(c));

/** The first that fits, longest first; the last one if none does. */
function fitting(options: string[], room = TITLE_ROOM): string {
  return options.find((o) => o.length <= room) ?? options.at(-1)!;
}

/* ── A car's own page ─────────────────────────────────────────────────── */

/** "2018 Toyota Highlander for sale in Lagos: ₦35M". The price tells two cars of the same name apart. */
export function carTitle(car: Listing): string {
  const price = car.priceMinor ? `: ${short(car.priceMinor)}` : "";
  return fitting([
    `${nameOf(car)} for sale in Lagos${price}`,
    `${plainName(car)} for sale in Lagos${price}`,
    `${nameOf(car)} in Lagos${price}`,
    `${plainName(car)} in Lagos${price}`,
    `${plainName(car)}${price}`,
  ]);
}

/* ── A make or a model (/buy/…) ───────────────────────────────────────── */

/** What buyers call it when that is not its name: nobody in Lagos asks for a "G-Class". */
const NICKNAME: Record<string, string> = { "G-Class": "G-Wagon" };

/** "Toyota Highlander", "Mercedes-Benz G-Class (G-Wagon)", "Toyota cars"; "Volvo vehicles" when all of them are trucks or buses. */
export function termName(term: Pick<Term, "label" | "family"> & { cars?: boolean }): string {
  if (!term.family) return `${term.label} ${term.cars === false ? "vehicles" : "cars"}`;
  const nickname = NICKNAME[term.family];
  return nickname ? `${term.label} (${nickname})` : term.label;
}

export function termTitle(term: Pick<Term, "label" | "family"> & { cars?: boolean; fromMinor: number | null; inStock?: number }): string {
  const name = termName(term);
  const price = term.fromMinor ? short(term.fromMinor) : null;
  if (!price) return `${name} for sale in Lagos`;
  if (!term.family) return fitting([`${name} for sale in Lagos: prices from ${price}`, `${name} for sale in Lagos`]);
  // One car has a price; several have a lowest one.
  const one = term.inStock === 1;
  return fitting([
    `${name} price in Nigeria: for sale ${one ? "at" : "from"} ${price}`,
    `${name} price in Nigeria${one ? ":" : ", from"} ${price}`,
    `${name} price in Nigeria`,
  ]);
}

/** One line of a price list: "2018 · from ₦35M". */
export interface PriceLine {
  label: string;
  fromMinor: number;
  toMinor: number;
  /** How many cars stand behind the line, and the first of them. */
  count: number;
  slug: string;
}

/** What each year of a model costs today, oldest first. Cars without a price are left out. */
export function pricesByYear(cars: (Listing & { slug: string })[]): PriceLine[] {
  const byYear = new Map<number, PriceLine>();
  for (const c of [...cars].sort((a, b) => a.year - b.year || (a.priceMinor ?? 0) - (b.priceMinor ?? 0))) {
    if (!c.priceMinor) continue;
    const line = byYear.get(c.year);
    if (!line) byYear.set(c.year, { label: String(c.year), fromMinor: c.priceMinor, toMinor: c.priceMinor, count: 1, slug: c.slug });
    else {
      line.count++;
      line.toMinor = Math.max(line.toMinor, c.priceMinor);
    }
  }
  return [...byYear.values()];
}

/** "₦31M" for one price, "from ₦35M" for several (null: there are dearer ones, and how dear is not said). */
export function priceFrom(line: { fromMinor: number; toMinor: number | null }): string {
  return line.fromMinor === line.toMinor ? short(line.fromMinor) : `from ${short(line.fromMinor)}`;
}

/** "₦31M" for one price, "₦35M to ₦55M" for several. */
export function priceSpan(line: Pick<PriceLine, "fromMinor" | "toMinor">): string {
  return line.fromMinor === line.toMinor ? short(line.fromMinor) : `${short(line.fromMinor)} to ${short(line.toMinor)}`;
}

/** At most `n` lines, evenly spread, always with the first and the last. */
function spread<T>(all: T[], n: number): T[] {
  if (all.length <= n) return all;
  return Array.from({ length: n }, (_, i) => all[Math.round((i * (all.length - 1)) / (n - 1))]);
}

/** "Toyota Highlander prices in Nigeria today: 2008 ₦14M, 2015 from ₦26M…", for as many lines as fit. */
export function termDescription(
  term: Pick<Term, "label" | "family"> & { cars?: boolean },
  lines: { label: string; fromMinor: number; toMinor: number | null }[],
): string {
  const name = termName(term);
  const close = "See the photos, then come and inspect in Lagos.";
  if (!lines.length) return `${name} for sale in Lagos. Tell Sabicars the year and the budget you want, and hear as soon as one arrives.`;
  if (term.family && lines.length === 1) return `${name} price in Nigeria today: ${priceFrom(lines[0])} for a ${lines[0].label}. ${close}`;
  // "Toyota car prices", as people say it, and "Volvo prices" when what we have is a truck.
  const priced = term.family ? name : term.cars === false ? term.label : `${term.label} car`;
  const say = (n: number) => `${priced} prices in Nigeria today: ${spread(lines, n).map((l) => `${l.label} ${priceFrom(l)}`).join(", ")}. ${close}`;
  return fitting([4, 3, 2].map(say), DESCRIPTION_ROOM);
}

/* ── The Hummer bus ───────────────────────────────────────────────────── */

export const HUMMER_TITLE = "Hummer bus price in Nigeria: Hummer 1, 2 and 3 for sale";

export interface HummerLine<T> extends PriceLine {
  type: 1 | 2 | 3;
  buses: T[];
}

/** Hummer 1, 2 and 3 as the market names them, each with its prices today and its buses, oldest first. */
export function hummerPrices<T extends Listing & { slug: string }>(buses: T[]): HummerLine<T>[] {
  return ([1, 2, 3] as const).flatMap((type) => {
    const mine = buses.filter((b) => Number(b.model.match(/hum+er\s*(\d)/i)?.[1]) === type && b.priceMinor).sort((a, b) => a.year - b.year || a.priceMinor! - b.priceMinor!);
    if (!mine.length) return [];
    const prices = mine.map((b) => b.priceMinor!);
    return [{ type, label: `Hummer ${type}`, fromMinor: Math.min(...prices), toMinor: Math.max(...prices), count: mine.length, slug: mine[0].slug, buses: mine }];
  });
}

export function hummerDescription(lines: Pick<PriceLine, "label" | "fromMinor" | "toMinor">[]): string {
  const prices = lines.map((l) => `${l.label} ${priceFrom(l)}`).join(", ");
  return `Toyota Hiace Hummer buses for sale in Lagos.${prices ? ` Prices today: ${prices}.` : ""} See the photos, then come and inspect.`;
}

/* ── Side by side (/compare/…) ────────────────────────────────────────── */

/** "Hiace (Hummer 1)" and "Hiace Hummer 1", "Santa Fe" and "Santa fe": typed by different people, the same car. */
const modelKey = (c: Listing) => `${c.make} ${c.model}`.toLowerCase().replace(/[()]/g, " ").replace(/\s+/g, " ").trim();
export const sameModel = (cars: Listing[]) => cars.every((c) => modelKey(c) === modelKey(cars[0]));

/**
 * The same car, the same year, listed twice. A buyer may still want to see the two together, but to a search engine
 * the page says nothing the cars' own pages do not, so it is not offered to one.
 */
export function isTwinComparison(cars: Listing[]): boolean {
  return sameModel(cars) && cars.every((c) => c.year === cars[0].year);
}

/** "2015 vs 2018 Toyota Highlander", "2018 Lexus RX 350 vs 2021 RX 350L": as people type it, nothing said twice. */
export function compareName(cars: Listing[]): string {
  const [first] = cars;
  if (sameModel(cars) && new Set(cars.map((c) => c.year)).size === cars.length) return `${cars.map((c) => c.year).join(" vs ")} ${first.make} ${first.model}`;
  if (isTwinComparison(cars)) return cars.map(nameOf).join(" vs ");
  return cars
    .map((c, i) => {
      if (i === 0 || c.make !== first.make) return nameOf(c);
      return c.year === first.year ? c.model : `${c.year} ${c.model}`;
    })
    .join(" vs ");
}

export function compareTitle(cars: Listing[]): string {
  const name = compareName(cars);
  // Two long names: the makes go before a model is cut in half. The page's own heading has them.
  const models = plain(cars.map((c) => `${c.year} ${c.model}`).join(" vs "));
  return fitting([`${name}: price and which to buy`, `${name}: which to buy`, `${plain(name)}: which to buy`, plain(name), `${models}: which to buy`, models]);
}

/**
 * What to call each car in a sentence about both. By model when that tells them apart ("the Highlander"), by year when
 * it is one model ("the 2015"), and by its place on the page when it is the same car twice ("the first").
 */
export function namesInSentence(cars: Listing[]): string[] {
  const models = new Set(cars.map(modelKey));
  if (models.size === cars.length) return cars.map((c) => `the ${c.model}`);
  if (sameModel(cars) && new Set(cars.map((c) => c.year)).size === cars.length) return cars.map((c) => `the ${c.year}`);
  if (new Set(cars.map((c) => `${c.year} ${modelKey(c)}`)).size === cars.length) return cars.map((c) => `the ${c.year} ${c.model}`);
  return cars.map((_, i) => `the ${["first", "second", "third"][i]}`);
}

export function compareDescription(cars: Listing[]): string {
  const priced = (c: Listing, name: string) => (c.priceMinor ? `${name} at ${short(c.priceMinor)}` : name);
  const say = (names: string[]) => `${cars.map((c, i) => priced(c, names[i])).join(" or ")}? See the difference in price, age, mileage and seats, and which one suits you.`;
  return fitting([say(cars.map(nameOf)), say(cars.map(plainName)), say(cars.map((c) => `${c.year} ${c.model}`))], DESCRIPTION_ROOM);
}

/**
 * The words on a car page's links to its comparisons with other cars. The years are always there, and the price too
 * where two would read the same (a Hummer 3 beside two Hummer 2s): links with the same words lead nobody anywhere.
 */
export function compareLinks(car: Listing, others: Listing[]): string[] {
  const words = others.map((o) => {
    if (isTwinComparison([car, o])) return `This one vs another ${o.year} ${o.model}`;
    if (sameModel([car, o])) return `${Math.min(car.year, o.year)} vs ${Math.max(car.year, o.year)} ${car.model}`;
    return `${car.year} ${car.model} vs ${o.year} ${o.model}`;
  });
  const alike = (w: string) => words.filter((x) => x.toLowerCase() === w.toLowerCase()).length > 1;
  return words.map((w, i) => (others[i].priceMinor && (alike(w) || isTwinComparison([car, others[i]])) ? `${w} at ${short(others[i].priceMinor!)}` : w));
}
