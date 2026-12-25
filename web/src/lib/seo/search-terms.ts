/**
 * The phrases buyers type into Google — "Toyota Highlander for sale in Lagos",
 * "Lexus RX 350 price in Nigeria" — mapped onto the stock. A listing is called
 * "Highlander XLE" or "RX 350 F SPORT"; a buyer searches for the family, so
 * every family with stock gets its own page (/buy/[term]).
 */

export interface Term {
  slug: string;
  label: string;
  make: string;
  /** Null for a make page ("Toyota"); the model family otherwise ("Highlander"). */
  family: string | null;
}

/** Families that are more than one word. Checked before the first-word rule. */
const MULTI_WORD = ["Land Cruiser Prado", "Land Cruiser", "Santa Fe", "Grand Cherokee", "Range Rover Sport", "Range Rover", "Hiace Hummer", "AMG GT"];

const MERCEDES_CLASS = /\b(G-Class|GLE|GLC|GLS|GLA|GLK|GL|ML|CLA|CLS|C-Class|E-Class|S-Class)\b/i;
/** "AMG G 63", "G550": the G-Class goes by its engine number. Filed under "AMG" until 25 December 2026, where nobody looked for it. */
const G_CLASS = /\bG ?\d{2,3}\b/i;
const LEXUS_CODE = /\b([A-Z]{2}) ?(\d{3})/i;

/** "Highlander XLE" → "Highlander"; "RX 350 F SPORT" → "RX 350"; "AMG GLE 43 Coupe 4MATIC (C292)" → "GLE". */
export function modelFamily(make: string, model: string): string {
  // Before the brackets go: "Hiace (Hummer 1)" is a Hummer bus however it was typed.
  if (/hiace/i.test(model) && /hum+er/i.test(model)) return "Hiace Hummer";
  const m = model.replace(/\(.*?\)/g, " ").replace(/\s+/g, " ").trim();
  if (make === "Mercedes-Benz") {
    const cls = m.match(MERCEDES_CLASS);
    if (cls) return /-class$/i.test(cls[1]) ? cls[1].replace(/^(.)/, (c) => c.toUpperCase()).replace(/-class$/i, "-Class") : cls[1].toUpperCase();
    if (G_CLASS.test(m)) return "G-Class";
  }
  if (make === "Lexus") {
    const code = m.match(LEXUS_CODE);
    if (code) return `${code[1].toUpperCase()} ${code[2]}`;
  }
  const lower = m.toLowerCase();
  const multi = MULTI_WORD.find((w) => lower.includes(w.toLowerCase()));
  if (multi) return multi;
  if (/\bhiace\b/i.test(m)) return "Hiace";
  return m.split(" ")[0];
}

export function slugPart(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function termFor(make: string, family: string | null): Term {
  return family
    ? { slug: `${slugPart(make)}-${slugPart(family)}`, label: `${make} ${family}`, make, family }
    : { slug: slugPart(make), label: make, make, family: null };
}

/**
 * Terms whose page is at another address; the old one sends people on. The Hiace Hummer family already has its own
 * page, and a second one would compete with it in search. "AMG" was the G-Class's page before it had its name.
 */
const ELSEWHERE: Record<string, string> = { "toyota-hiace-hummer": "/hummer-bus", "mercedes-benz-amg": "/buy/mercedes-benz-g-class" };

/** The page for a term. */
export function termHref(slug: string): string {
  return ELSEWHERE[slug] ?? `/buy/${slug}`;
}

/**
 * The model page that says all a make page would: with one Cadillac model in stock, "Cadillac cars" and "Cadillac
 * Escalade" are the same page twice. Search engines are shown the model's. Null for a model, or for a make with several.
 */
export function onlyModelOf<T extends Term & { inStock: number }>(term: Term, all: T[]): T | null {
  if (term.family) return null;
  const models = all.filter((t) => t.make === term.make && t.family && t.inStock > 0);
  return models.length === 1 ? models[0] : null;
}
