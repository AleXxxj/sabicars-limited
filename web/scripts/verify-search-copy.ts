/**
 * The words search engines print for Sabicars (lib/seo/titles.ts), the names in a comparison (lib/compare.ts), and the
 * key that lets Bing trust our notices (lib/seo/indexnow.ts). All of it is written by code from the stock, so one odd
 * car can make nonsense nobody sees: a title cut in half, "the Highlander is cheaper than the Highlander", or the same
 * car compared with itself. This reads every sentence for the whole stock.
 *
 *   npm run test:search-copy             the checks
 *   npm run test:search-copy -- --show   …and every title and description, to read
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { comparisonLinks, compareSummary, differences } from "../src/lib/compare";
import { sharePhoto } from "../src/lib/media";
import type { VehicleWithCover } from "../src/lib/repositories/vehicles";
import { INDEXNOW_KEY, indexNowMessage } from "../src/lib/seo/indexnow";
import { modelFamily, onlyModelOf, termFor, termHref } from "../src/lib/seo/search-terms";
import { mainPhotoJsonLd } from "../src/lib/seo/structured-data";
import {
  carTitle,
  compareDescription,
  compareLinks,
  compareName,
  compareTitle,
  DESCRIPTION_ROOM,
  HUMMER_TITLE,
  hummerDescription,
  hummerPrices,
  isTwinComparison,
  namesInSentence,
  priceSpan,
  pricesByYear,
  termDescription,
  termTitle,
  TITLE_ROOM,
} from "../src/lib/seo/titles";
import { photoAlt } from "../src/lib/vehicle";

let failed = 0;
let checks = 0;
function check(what: string, ok: boolean, detail = "") {
  checks++;
  if (ok) return;
  failed++;
  console.error(`✗ ${what}${detail ? `: ${detail}` : ""}`);
}
const show = process.argv.includes("--show");
const say = (...words: string[]) => show && console.log(...words);

/** The cars on sale on 25 December 2026, as the site showed them: year, make, model, price in millions of naira, body, address. */
const STOCK: [number, string, string, number | null, string, string][] = [
  [2011, "Acura", "MDX", 10.5, "suv", "2011-acura-mdx"],
  [2009, "Lexus", "RX 350", 11.5, "suv", "2009-lexus-rx-350"],
  [2016, "Ford", "Taurus", 12, "sedan", "2016-ford-taurus"],
  [2008, "Toyota", "Highlander", 14, "suv", "2008-toyota-highlander"],
  [2017, "Hyundai", "Sonata", 14, "sedan", "2017-hyundai-sonata"],
  [2006, "Toyota", "Hiace XH10", 14.5, "bus", "2006-toyota-short-hiace-old-model"],
  [2010, "Lexus", "IS 250 AWD", 15, "sedan", "2010-lexus-is-250-awd"],
  [2018, "Toyota", "Corolla", 15, "sedan", "2018-toyota-corolla"],
  [2016, "Ford", "Edge Titanium", 16, "suv", "2016-ford-edge-titanium"],
  [2010, "Toyota", "Venza", 16.5, "suv", "2010-toyota-venza"],
  [2014, "Toyota", "Camry SE", 16.5, "sedan", "2014-toyota-camry-se"],
  [2013, "Toyota", "Highlander Limited", 18.5, "suv", "2013-toyota-highlander-le"],
  [2017, "Hyundai", "Santa Fe", 19, "suv", "2017-hyundai-santa-fe-2"],
  [2017, "Hyundai", "Santa fe", 19, "suv", "2017-hyundai-santa-fe-3"],
  [2017, "Hyundai", "Santa Fe", 19.5, "suv", "2017-hyundai-santa-fe"],
  [2015, "Mercedes-Benz", "ML350", 21, "suv", "2015-mercedes-benz-ml350"],
  [2014, "Toyota", "Venza", 22, "suv", "2014-toyota-venza"],
  [2015, "Toyota", "Venza", 23.2, "suv", "2015-toyota-venza"],
  [2007, "Toyota", "Hiace (Hummer 1)", 24, "bus", "2007-toyota-hiace-hummer-1"],
  [2013, "Toyota", "Hiace Hummer 1", 24, "bus", "2013-toyota-hiace-hummer-1"],
  [2014, "Toyota", "Hiace Hummer 1", 24, "bus", "2014-toyota-hiace-hummer-1"],
  [2013, "Lexus", "RX 350", 24.5, "suv", "2013-lexus-rx-350"],
  [2018, "Toyota", "RAV4", 24.5, "suv", "2018-toyota-rav4"],
  [2000, "Volvo", "FL7", 25, "truck", "2000-volvo-fl7"],
  [2014, "Hyundai", "Santa Fe Sport", 25, "suv", "2014-hyundai-santa-fe-sport"],
  [2014, "Mercedes-Benz", "C-Class", 25, "sedan", "2014-mercedes-benz-c-class"],
  [2012, "Toyota", "Land Cruiser Prado", 25.5, "suv", "2012-toyota-land-cruiser-prado"],
  [2015, "Toyota", "Highlander Limited", 26, "suv", "2015-toyota-highlander-limited"],
  [2018, "Toyota", "RAV4", 26, "suv", "2018-toyota-rav4-2"],
  [2013, "Toyota", "Hiace Hummer 2", 30, "bus", "2013-toyota-hiace-hummer-2"],
  [2017, "Toyota", "Highlander", 31, "suv", "2017-toyota-highlander"],
  [2016, "Mercedes-Benz", "GLE 350", 33.2, "suv", "2016-mercedes-benz-benz-gle-350"],
  [2014, "Toyota", "Coaster", 35, "bus", "2014-toyota-coaster"],
  [2015, "Toyota", "Highlander", 35, "suv", "2015-toyota-highlander"],
  [2018, "Toyota", "Highlander", 35, "suv", "2018-toyota-highlander"],
  [2019, "Toyota", "Hiace Hummer 2", 36, "bus", "2019-toyota-hiace-hummer-2"],
  [2018, "Toyota", "Highlander", 37, "suv", "2018-toyota-highlander-2"],
  [2014, "Toyota", "Land Cruiser Prado", 38, "suv", "2014-toyota-land-cruiser-prado"],
  [2016, "Toyota", "Hiace Hummer 3", 38, "bus", "2016-toyota-hiace-hummer-3"],
  [2018, "Lexus", "RX 350", 39.5, "suv", "2018-lexus-rx-350"],
  [2017, "Toyota", "Land Cruiser prado VX", 40, "suv", "2017-toyota-land-cruiser-prado-vx"],
  [2021, "Lexus", "RX 350L", 40, "suv", "2021-lexus-rx-350l"],
  [2016, "Lexus", "RX 350", 40.5, "suv", "2016-lexus-rx-350"],
  [2019, "Mercedes-Benz", "AMG GLE 43 Coupe 4MATIC (C292)", 41, "suv", "2019-mercedes-benz-amg-gle-43-coupe-4matic-c292"],
  [2018, "Lexus", "RX 350", 46, "suv", "2018-lexus-rx-350-2"],
  [2016, "Lexus", "GX 460", 47.5, "suv", "2016-lexus-gx-460"],
  [2016, "Lexus", "RX 350", 47.8, "suv", "2016-lexus-rx-350-2"],
  [2017, "Lexus", "RX 350", 47.8, "suv", "2017-lexus-rx-350"],
  [2016, "Toyota", "4Runner Limited", 53, "suv", "2016-toyota-4runner-limited"],
  [2014, "Toyota", "Land Cruiser Prado GRJ150L", 55, "suv", "2014-toyota-land-cruiser-prado-grj150l"],
  [2018, "Toyota", "Highlander Limited", 55, "suv", "2018-toyota-highlander-limited"],
  [2018, "Toyota", "Highlander XLE", 55, "suv", "2018-toyota-highlander-xle"],
  [2017, "Lexus", "ES 350", 58, "sedan", "2017-lexus-es-350"],
  [2021, "Toyota", "Highlander", 60, "suv", "2021-toyota-highlander"],
  [2017, "Mercedes-Benz", "GLC 300 4MATIC (X253 generation)", 65, "suv", "2017-mercedes-benz-glc-300-4matic-x253-generation"],
  [2026, "Changan", "UNI-K", 66, "suv", "2026-changan-uni-k"],
  [2022, "Toyota", "Highlander", 112, "suv", "2022-toyota-highlander"],
  [2022, "Lexus", "RX 350 F SPORT", 115, "suv", "2022-lexus-rx-350-f-sport"],
  [2024, "Mercedes-Benz", "GLE 450 4MATIC", 165, "suv", "2024-mercedes-benz-gle-450-4matic"],
  [2021, "Cadillac", "Escalade 5th Generation", 220, "suv", "2021-cadillac-escalade-5th-generation"],
  [2024, "Mercedes-Benz", "AMG GLE 53 Coupe", 250, "suv", "2024-mercedes-benz-gle-53-amg-coupe"],
  [2024, "Lexus", "GX 550", 500, "suv", "2024-lexus-gx-550"],
  [2024, "Mercedes-Benz", "AMG G 63", 700, "suv", "2024-mercedes-benz-amg-g-class"],
];

const cars = STOCK.map(([year, make, model, millions, body, slug]) => ({
  id: slug,
  slug,
  year,
  make,
  model,
  body,
  priceMinor: millions === null ? null : Math.round(millions * 1_000_000) * 100,
  segment: "regular",
  mileageKm: null,
  seats: null,
  horsepower: null,
  drivetrain: null,
  fuel: "petrol",
  transmission: "automatic",
})) as unknown as VehicleWithCover[];
const car = (slug: string) => cars.find((c) => c.slug === slug)!;

/** What no reader should ever meet: a gap where a fact should be, a long dash, a doubled word or space. */
const NONSENSE = /undefined|null|NaN|Infinity|\u2014|\bthe the\b| {2}|\s[,.]|\(\s*\)|:\s*$/i;
function reads(what: string, words: string, room?: number) {
  check(`${what} reads properly`, words.length > 0 && !NONSENSE.test(words), words);
  if (room) check(`${what} fits`, words.length <= room, `${words.length} letters: ${words}`);
}

/* ── A car's own page ─────────────────────────────────────────────────── */

check("a car's title has its name, the place and the price", carTitle(car("2018-toyota-highlander")) === "2018 Toyota Highlander for sale in Lagos: ₦35M", carTitle(car("2018-toyota-highlander")));
check("a car without a price says nothing about one", carTitle({ year: 2020, make: "Kia", model: "Rio", priceMinor: null }) === "2020 Kia Rio for sale in Lagos");
check("a Hummer keeps its number, bracketed or not", carTitle(car("2007-toyota-hiace-hummer-1")).startsWith("2007 Toyota Hiace (Hummer 1) for sale"));
const titles = new Map<string, string>();
for (const c of cars) {
  const title = carTitle(c);
  say(String(title.length).padStart(3), title);
  reads(`the title of ${c.slug}`, title, TITLE_ROOM);
  check(`the title of ${c.slug} has the year`, title.startsWith(`${c.year} ${c.make} `), title);
  const twin = titles.get(title);
  if (twin) check(`${c.slug} and ${twin} have titles of their own`, isTwinComparison([c, car(twin)]) && c.priceMinor === car(twin).priceMinor, title);
  titles.set(title, c.slug);
}

/* ── Photos ───────────────────────────────────────────────────────────── */

check("a Hummer's photo says it is a bus", photoAlt(car("2019-toyota-hiace-hummer-2")) === "2019 Toyota Hiace Hummer 2 bus for sale in Lagos", photoAlt(car("2019-toyota-hiace-hummer-2")));
check("and which photo it is", photoAlt(car("2007-toyota-hiace-hummer-1"), 11) === "2007 Toyota Hiace (Hummer 1) bus for sale in Lagos, photo 12", photoAlt(car("2007-toyota-hiace-hummer-1"), 11));
check("a car's does not", photoAlt(car("2018-toyota-highlander")) === "2018 Toyota Highlander for sale in Lagos");
check("a bus is not called one twice", photoAlt({ year: 2015, make: "Toyota", model: "Coaster Bus", body: "bus" }) === "2015 Toyota Coaster Bus for sale in Lagos");
for (const c of cars) reads(`the words of ${c.slug}'s photo`, photoAlt(c, 1));
check("a page with no photo keeps the logo card", sharePhoto(null, "x") === undefined && sharePhoto(undefined, "x") === undefined);
const photo = "https://res.cloudinary.com/dbmtqpex2/image/upload/v1/sabicars/a.jpg";
check("a shared link's picture has our logo on it", /l_brand:photo-mark/.test(sharePhoto(photo, "x")![0].url));
const [forGoogle] = mainPhotoJsonLd("/hummer-bus", photo);
check("and Google is given the whole photo, logo and all, for the page's full address", /^https:\/\/[^/]+\/hummer-bus$/.test(forGoogle.url) && /c_limit,w_1600/.test(forGoogle.primaryImageOfPage) && /l_brand:photo-mark/.test(forGoogle.primaryImageOfPage), JSON.stringify(forGoogle));
check("or none, when there is none", mainPhotoJsonLd("/x", null).length === 0);

/* ── Makes and models ─────────────────────────────────────────────────── */

for (const [make, model, family] of [
  ["Toyota", "Highlander XLE", "Highlander"],
  ["Toyota", "Land Cruiser prado VX", "Land Cruiser Prado"],
  ["Toyota", "Hiace (Hummer 1)", "Hiace Hummer"],
  ["Toyota", "Hiace Humer 3", "Hiace Hummer"],
  ["Toyota", "Hiace XH10", "Hiace"],
  ["Lexus", "RX 350 F SPORT", "RX 350"],
  ["Lexus", "RX350L", "RX 350"],
  ["Mercedes-Benz", "AMG G 63", "G-Class"],
  ["Mercedes-Benz", "G550", "G-Class"],
  ["Mercedes-Benz", "G-Class", "G-Class"],
  ["Mercedes-Benz", "AMG GT 63 S", "AMG GT"],
  ["Mercedes-Benz", "AMG GLE 43 Coupe 4MATIC (C292)", "GLE"],
  ["Mercedes-Benz", "GL 450", "GL"],
  ["Mercedes-Benz", "GLC 300 4MATIC (X253 generation)", "GLC"],
  ["Mercedes-Benz", "C-Class", "C-Class"],
  ["Hyundai", "Santa fe", "Santa Fe"],
] as const)
  check(`"${make} ${model}" is filed under ${family}`, modelFamily(make, model) === family, modelFamily(make, model));
check("the old address of the G-Class page leads to the new one", termHref("mercedes-benz-amg") === "/buy/mercedes-benz-g-class");
check("the Hummers have one page, not two", termHref("toyota-hiace-hummer") === "/hummer-bus");

// As repositories/vehicles.ts counts them.
const terms = new Map<string, ReturnType<typeof termFor> & { inStock: number; fromMinor: number | null; cars: boolean }>();
for (const c of cars)
  for (const t of [termFor(c.make, null), termFor(c.make, modelFamily(c.make, c.model))]) {
    const entry = terms.get(t.slug) ?? { ...t, inStock: 0, fromMinor: null, cars: false };
    if (!["bus", "van", "truck", "pickup"].includes(c.body!)) entry.cars = true;
    entry.inStock++;
    if (c.priceMinor && (entry.fromMinor === null || c.priceMinor < entry.fromMinor)) entry.fromMinor = c.priceMinor;
    terms.set(t.slug, entry);
  }
const all = [...terms.values()];
say("");
for (const t of all) {
  if (termHref(t.slug) !== `/buy/${t.slug}`) continue;
  const only = onlyModelOf(t, all);
  const lines = t.family
    ? pricesByYear(cars.filter((c) => c.make === t.make && modelFamily(c.make, c.model) === t.family))
    : all.filter((m) => m.make === t.make && m.family).map((m) => ({ label: m.family!, fromMinor: m.fromMinor!, toMinor: m.inStock > 1 ? null : m.fromMinor }));
  const [title, description] = [termTitle(t), termDescription(t, lines)];
  say(String(title.length).padStart(3), `/buy/${t.slug}`.padEnd(34), title, only ? `(search engines are shown /buy/${only.slug})` : "");
  say(String(description.length).padStart(3), " ".repeat(34), description);
  reads(`the title of /buy/${t.slug}`, title, TITLE_ROOM);
  reads(`the description of /buy/${t.slug}`, description, DESCRIPTION_ROOM);
}
const term = (slug: string) => terms.get(slug)!;
check("a model's title answers how much", termTitle(term("toyota-highlander")) === "Toyota Highlander price in Nigeria: for sale from ₦14M", termTitle(term("toyota-highlander")));
check("one car has a price, not a lowest one", termTitle(term("acura-mdx")) === "Acura MDX price in Nigeria: for sale at ₦10.5M", termTitle(term("acura-mdx")));
check("a make's prices are its cars' prices", termDescription(term("ford"), [{ label: "Taurus", fromMinor: 12e8, toMinor: 12e8 }]).startsWith("Ford car prices in Nigeria today: Taurus ₦12M."));
check("the G-Class says what people call it", termTitle(term("mercedes-benz-g-class")).includes("(G-Wagon)"));
check("a make with only a truck is not called cars", termTitle(term("volvo")).startsWith("Volvo vehicles"));
check("a make with one model leaves search to that model's page", onlyModelOf(term("cadillac"), all)?.slug === "cadillac-escalade");
check("a make with several does not", onlyModelOf(term("toyota"), all) === null);
check("a sold-out model still reads properly", termTitle({ label: "Kia Rio", family: "Rio", fromMinor: null }) === "Kia Rio for sale in Lagos" && !NONSENSE.test(termDescription({ label: "Kia Rio", family: "Rio" }, [])));
const highlanders = pricesByYear(cars.filter((c) => c.model.startsWith("Highlander")));
check(
  "each year of the Highlander has its lowest price and its dearest",
  highlanders.map((l) => `${l.label} ${priceSpan(l)}`).join(", ") === "2008 ₦14M, 2013 ₦18.5M, 2015 ₦26M to ₦35M, 2017 ₦31M, 2018 ₦35M to ₦55M, 2021 ₦60M, 2022 ₦112M",
  highlanders.map((l) => `${l.label} ${priceSpan(l)}`).join(", "),
);

/* ── The Hummer bus ───────────────────────────────────────────────────── */

const hummers = hummerPrices(cars.filter((c) => /hum+er/i.test(c.model)));
check(
  "Hummer 1, 2 and 3 each have their own prices and years",
  hummers.map((h) => `${h.label} ${priceSpan(h)} (${h.buses.map((b) => b.year).join(", ")})`).join("; ") ===
    "Hummer 1 ₦24M (2007, 2013, 2014); Hummer 2 ₦30M to ₦36M (2013, 2019); Hummer 3 ₦38M (2016)",
  hummers.map((h) => `${h.label} ${priceSpan(h)} (${h.buses.map((b) => b.year).join(", ")})`).join("; "),
);
reads("the Hummer title", HUMMER_TITLE, TITLE_ROOM);
reads("the Hummer description", hummerDescription(hummers), DESCRIPTION_ROOM);
reads("the Hummer description with none in stock", hummerDescription([]), DESCRIPTION_ROOM);
say("", hummerDescription(hummers));

/* ── Side by side ─────────────────────────────────────────────────────── */

const links = comparisonLinks(cars);
say("");
for (const l of links) {
  const pair = l.slugs.map(car);
  const [title, description] = [compareTitle(pair), compareDescription(pair)];
  say(String(title.length).padStart(3), title, `| ${l.title}`);
  say(String(description.length).padStart(3), `   ${description}`);
  reads(`the title of ${l.path}`, title, TITLE_ROOM);
  reads(`the description of ${l.path}`, description, DESCRIPTION_ROOM);
  // Two of the same car beside one rival: their rows end with the prices, to tell them apart.
  check(`the link to ${l.path} has the words the page is headed with`, l.title === compareName(pair) || l.title.startsWith(`${compareName(pair)}: ₦`), l.title);
}
check("the comparison Google shows most is one we list", links.some((l) => l.path === "/compare/2015-toyota-highlander-vs-2018-toyota-highlander" && l.title === "2015 vs 2018 Toyota Highlander"));
check("two far years of one model at the same money are listed too", links.some((l) => l.path === "/compare/2007-toyota-hiace-hummer-1-vs-2014-toyota-hiace-hummer-1"));
check("the first few SUV rows are all different models", (() => {
  const first = links.filter((l) => l.body === "SUV").slice(0, 8).map((l) => l.slugs.map((s) => `${car(s).make} ${modelFamily(car(s).make, car(s).model)}`).sort().join());
  return first.length === 8 && new Set(first).size === 8;
})());
check("and the pair Google shows most is among them", links.filter((l) => l.body === "SUV").slice(0, 8).some((l) => l.title === "2015 vs 2018 Toyota Highlander"), links.filter((l) => l.body === "SUV").slice(0, 8).map((l) => l.title).join(" / "));
check("no comparison is listed twice", new Set(links.map((l) => l.path)).size === links.length);
const rowPrices = (l: (typeof links)[number]) => l.slugs.map((s) => car(s).priceMinor).join();
for (const l of links) {
  const twin = links.find((o) => o !== l && o.title === l.title);
  check(`only one row reads "${l.title}"`, !twin || rowPrices(twin) === rowPrices(l), twin?.path);
}
check("the same car from the same year is never set against itself", links.every((l) => !isTwinComparison(l.slugs.map(car))));
for (const c of cars) {
  const rivals = cars.some((o) => o !== c && o.body === c.body && o.model !== c.model);
  check(`${c.slug} is in a comparison`, !rivals || links.some((l) => l.slugs.includes(c.slug)));
}
check("a make is not said twice", compareName([car("2018-lexus-rx-350"), car("2021-lexus-rx-350l")]) === "2018 Lexus RX 350 vs 2021 RX 350L");
check("nor a year", compareName([car("2018-toyota-corolla"), car("2018-toyota-rav4")]) === "2018 Toyota Corolla vs RAV4");
check("two makes are both named", compareName([car("2016-ford-taurus"), car("2017-hyundai-sonata")]) === "2016 Ford Taurus vs 2017 Hyundai Sonata");
check("one model is told apart by its year", namesInSentence([car("2015-toyota-highlander"), car("2018-toyota-highlander")]).join() === "the 2015,the 2018");
const linksFrom = (from: string, ...to: string[]) => compareLinks(car(from), to.map(car)).join(" / ");
check("a link on a car's page names the years, oldest first", linksFrom("2018-toyota-highlander", "2015-toyota-highlander") === "2015 vs 2018 Highlander");
check("and the price, when it is the same car twice", linksFrom("2018-toyota-highlander", "2018-toyota-highlander-2") === "This one vs another 2018 Highlander at ₦37M");
check(
  "or when two would read the same",
  linksFrom("2015-toyota-highlander", "2018-toyota-highlander", "2018-toyota-highlander-2", "2017-toyota-highlander") ===
    "2015 vs 2018 Highlander at ₦35M / 2015 vs 2018 Highlander at ₦37M / 2015 vs 2017 Highlander",
  linksFrom("2015-toyota-highlander", "2018-toyota-highlander", "2018-toyota-highlander-2", "2017-toyota-highlander"),
);
for (const c of cars) {
  // The three nearest in price, much as the car's page has them.
  const near = cars.filter((o) => o !== c && o.body === c.body).sort((a, b) => Math.abs(a.priceMinor! - c.priceMinor!) - Math.abs(b.priceMinor! - c.priceMinor!)).slice(0, 3);
  const words = compareLinks(c, near).map((w) => w.toLowerCase());
  const same = near.some((a, i) => near.slice(i + 1).some((b) => isTwinComparison([a, b]) && a.priceMinor === b.priceMinor));
  check(`the links on ${c.slug} can be told apart`, same || new Set(words).size === words.length, words.join(" / "));
}

// Anybody can put any two cars side by side, so every pair there could be, both ways round.
for (const a of cars)
  for (const b of cars) {
    if (a === b) continue;
    const names = namesInSentence([a, b]);
    check(`${a.slug} and ${b.slug} have different names in a sentence`, names[0].toLowerCase() !== names[1].toLowerCase(), names.join(" / "));
    for (const s of [compareSummary([a, b]), ...differences([a, b])]) {
      if (NONSENSE.test(s)) check(`${a.slug} and ${b.slug}`, false, s);
      const [first] = names.filter((n) => s.toLowerCase().split(n.toLowerCase()).length > 2 && !names.some((o) => o !== n && o.toLowerCase().includes(n.toLowerCase())));
      if (first) check(`${a.slug} and ${b.slug}: a sentence sets a car against itself`, false, s);
    }
  }
const three = [car("2018-toyota-highlander"), car("2018-toyota-highlander-2"), car("2018-toyota-highlander-xle")];
check("three of one car are told apart by their place", new Set(namesInSentence(three)).size === 3, namesInSentence(three).join(" / "));
say("", ...differences([car("2015-toyota-highlander"), car("2018-toyota-highlander")]));
say("", ...differences([car("2018-toyota-highlander"), car("2018-toyota-highlander-2")]));

/* ── The notice to Bing ───────────────────────────────────────────────── */

const publicDir = join(import.meta.dirname, "..", "public");
const keys = readdirSync(publicDir).filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));
check("one key file is served, under the key's own name", keys.length === 1 && keys[0] === `${INDEXNOW_KEY}.txt`, keys.join());
check("and it holds the key", keys.length === 1 && readFileSync(join(publicDir, keys[0]), "utf8") === INDEXNOW_KEY);
const notice = indexNowMessage(["/vehicles/a", "/vehicles/a", "//elsewhere.com/x", "https://elsewhere.com/x"], "https://sabicars.com");
check("the notice names our own pages only, each once", notice.host === "sabicars.com" && notice.urlList.join() === "https://sabicars.com/vehicles/a", JSON.stringify(notice));

if (failed) {
  console.error(`\n✗ search copy: ${failed} of ${checks} checks failed`);
  process.exit(1);
}
console.log(`✓ search copy: ${checks} checks`);
