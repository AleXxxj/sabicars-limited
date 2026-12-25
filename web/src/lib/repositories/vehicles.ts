import "server-only";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { and, asc, count, desc, eq, gte, inArray, lte, ne, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { dealers, locations, notifications, settings, vehicleMedia, vehicles, type Vehicle, type VehicleMedia } from "@/db/schema";
import { TAGS } from "@/lib/cache-tags";
import { DRIVE_PLAN, depositMinorFor } from "@/lib/drive-plan";
import { HERO_SLIDE_KEYS, heroPickProblem, readHeroPicks, type HeroPickSlugs, type HeroSlideKey } from "@/lib/hero-slides";
import { HERO_VIDEO_SECONDS_KEY, readVideoSeconds } from "@/lib/hero-video";
import { CAR_BODIES, type InventoryFilters } from "@/lib/inventory-filters";
import { verificationMap, type Verification } from "@/lib/repositories/inspections";
import { mayBePrefix, readWant, wantsSomething } from "@/lib/matching";
import { modelFamily, termFor, type Term } from "@/lib/seo/search-terms";
import { readSearch } from "@/lib/search-text";
import { vehicleTitle } from "@/lib/vehicle";

/**
 * Statuses that appear in listings. A reserved car stays listed (marked
 * Reserved) so interest is not lost if the reservation lapses; drafts and
 * unlisted cars never leave the admin.
 */
export const LISTED = ["available", "reserved"] as const;

/**
 * A sold car keeps its own page — a link someone shared still works, and a
 * record of what Sabicars has sold is proof in itself — but it leaves the
 * listings and is not offered to search engines.
 */
/** The statuses whose car page still answers: on sale, reserved, or sold (kept as a record). */
export const HAS_PAGE = ["available", "reserved", "sold"] as const;

export const PAGE_SIZE = 24;

export type VehicleWithCover = Vehicle & {
  cover: Pick<VehicleMedia, "url" | "alt" | "width" | "height"> | null;
  /** The car's live Sabicars Verified report, if it has one. */
  verification: Verification | null;
};

/**
 * Exactly what a vehicle card shows, and nothing else. Anything sent to the
 * browser as data (not rendered on the server) goes through this: a vehicle
 * row also carries the chassis number, the consignor and the custodian.
 */
export type CardVehicle = Pick<
  Vehicle,
  "id" | "slug" | "year" | "make" | "model" | "body" | "priceMinor" | "status" | "badge" | "createdAt" | "condition" | "mileageKm" | "transmission" | "drivetrain" | "fuel" | "heldOffsite"
> & { cover: VehicleWithCover["cover"]; verification: VehicleWithCover["verification"] };

export function toCard(v: VehicleWithCover): CardVehicle {
  const { id, slug, year, make, model, body, priceMinor, status, badge, createdAt, condition, mileageKm, transmission, drivetrain, fuel, heldOffsite, cover, verification } = v;
  return { id, slug, year, make, model, body, priceMinor, status, badge, createdAt, condition, mileageKm, transmission, drivetrain, fuel, heldOffsite, cover, verification };
}

/* ── Reading through the data cache ────────────────────────────────────── */

/*
 * The pages a crowd lands on — the inventory with its filters — are rendered
 * for each visitor, so without a cache every visitor would cost a dozen
 * database queries, and a viral post would queue thousands of visitors behind
 * a database that takes about a hundred connections. Those reads come from
 * Next's data cache instead: the database is asked once a minute per view,
 * whatever the crowd. A staff change does not wait for the minute:
 * refreshPublicPages() expires TAGS.inventory at once.
 */
const STOCK_SECONDS = 60;

/**
 * The data cache keeps what a function returns as JSON, so its Dates come back
 * as strings. Every card read from the cache passes through this before use,
 * so "New arrival" (badgeFor), the verification date and every .getTime()
 * keep working. A fresh read already holds real Dates; new Date() of a Date is
 * the same moment, so both cases are safe.
 */
function reviveCard(c: CardVehicle): CardVehicle {
  return {
    ...c,
    createdAt: new Date(c.createdAt),
    verification: c.verification ? { ...c.verification, inspectedAt: new Date(c.verification.inspectedAt) } : null,
  };
}

/** The dealer every public page belongs to until the dealer network opens (architecture §2.3). */
const sabicarsId = cache(async (): Promise<string> => {
  const [row] = await db.select({ id: dealers.id }).from(dealers).where(eq(dealers.slug, "sabicars")).limit(1);
  if (!row) throw new Error("The Sabicars dealer row is missing — run the legacy import or seed.");
  return row.id;
});

async function withCovers(rows: Vehicle[]): Promise<VehicleWithCover[]> {
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const [covers, verified] = await Promise.all([
    db
      .select({ vehicleId: vehicleMedia.vehicleId, url: vehicleMedia.url, alt: vehicleMedia.alt, width: vehicleMedia.width, height: vehicleMedia.height })
      .from(vehicleMedia)
      .where(and(inArray(vehicleMedia.vehicleId, ids), eq(vehicleMedia.position, 0), eq(vehicleMedia.kind, "photo"))),
    verificationMap(ids),
  ]);
  const byVehicle = new Map(covers.map(({ vehicleId, ...c }) => [vehicleId, c]));
  // A car held outside the showroom never carries the seal, whatever reports exist on it: the seal is
  // only given to cars the Sabicars team inspects at the showroom.
  return rows.map((r) => ({ ...r, cover: byVehicle.get(r.id) ?? null, verification: r.heldOffsite ? null : (verified.get(r.id) ?? null) }));
}

/** Featured first, then newest — what the homepage and showcases lead with. */
export async function featuredVehicles(limit = 6): Promise<VehicleWithCover[]> {
  const rows = await db
    .select()
    .from(vehicles)
    .where(and(eq(vehicles.dealerId, await sabicarsId()), inArray(vehicles.status, [...LISTED])))
    .orderBy(desc(vehicles.isFeatured), desc(vehicles.createdAt))
    .limit(limit);
  return withCovers(rows);
}

/** Vehicles staff have chosen for the homepage hero. */
export async function heroVehicles(limit = 8): Promise<VehicleWithCover[]> {
  const rows = await db
    .select()
    .from(vehicles)
    .where(and(eq(vehicles.dealerId, await sabicarsId()), eq(vehicles.inHero, true), inArray(vehicles.status, [...LISTED])))
    .orderBy(desc(vehicles.createdAt))
    .limit(limit);
  return withCovers(rows);
}

/* ── Homepage ──────────────────────────────────────────────────────────── */

/** Figures the homepage states as fact — all live, so none can drift out of date. */
export async function inventoryStats(): Promise<{ inStock: number; makes: number; fromMinor: number | null }> {
  const [row] = await db
    .select({
      inStock: count(),
      makes: sql<number>`count(DISTINCT ${vehicles.make})::int`,
      fromMinor: sql<number | null>`min(${vehicles.priceMinor})`,
    })
    .from(vehicles)
    .where(and(eq(vehicles.dealerId, await sabicarsId()), inArray(vehicles.status, [...LISTED])));
  return { inStock: row.inStock, makes: row.makes, fromMinor: row.fromMinor === null ? null : Number(row.fromMinor) };
}

export interface CategoryTile {
  key: "cars" | "suvs" | "buses" | "trucks";
  label: string;
  href: string;
  count: number;
  coverUrl: string | null;
}

/**
 * Tile photographs chosen by eye (26 Sep 2026), because the best photo of a
 * category is rarely its newest car's cover: a clean saloon for cars, the
 * high roof that gives the Hummer bus its name, and the truck's best angle. Each
 * falls back to the automatic choice as soon as that vehicle is no longer
 * listed. Replace when better photography arrives (an admin control for this
 * belongs with the media work).
 */
const CURATED_COVERS: Partial<Record<CategoryTile["key"], { slug: string; position: number }>> = {
  cars: { slug: "2010-lexus-is-250-awd", position: 0 },
  buses: { slug: "2016-toyota-hiace-hummer-3", position: 1 },
  trucks: { slug: "2000-volvo-fl7", position: 3 },
};

/**
 * The four ways into the inventory, each with a real photograph and a live
 * count: cars, SUVs, buses (Hummers first) and trucks. Luxury is not a tile —
 * most luxury stock is SUVs, so the two tiles showed the same cars.
 */
export async function categoryTiles(): Promise<CategoryTile[]> {
  const dealerId = await sabicarsId();
  const isHummer = sql`${vehicles.model} ~* 'hum+er'`;
  const defs: { key: CategoryTile["key"]; label: string; href: string; where: SQL; prefer?: SQL }[] = [
    { key: "cars", label: "Saloon cars", href: "/vehicles?body=car", where: inArray(vehicles.body, [...CAR_BODIES]) },
    { key: "suvs", label: "SUVs", href: "/vehicles?body=suv", where: eq(vehicles.body, "suv") },
    { key: "buses", label: "Buses", href: "/vehicles?body=bus", where: eq(vehicles.body, "bus"), prefer: isHummer },
    { key: "trucks", label: "Trucks", href: "/vehicles?body=truck", where: eq(vehicles.body, "truck") },
  ];
  const candidates = await Promise.all(
    defs.map(async (d) => {
      const base = and(eq(vehicles.dealerId, dealerId), inArray(vehicles.status, [...LISTED]), d.where);
      const curated = CURATED_COVERS[d.key];
      const [[{ n }], covers, [pick]] = await Promise.all([
        db.select({ n: count() }).from(vehicles).where(base),
        // The best-merchandised vehicles in the category: featured first, then newest.
        db
          .select({ vehicleId: vehicles.id, url: vehicleMedia.url })
          .from(vehicles)
          .innerJoin(vehicleMedia, and(eq(vehicleMedia.vehicleId, vehicles.id), eq(vehicleMedia.position, 0)))
          .where(base)
          .orderBy(...(d.prefer ? [desc(d.prefer)] : []), desc(vehicles.isFeatured), desc(vehicles.createdAt))
          .limit(8),
        curated
          ? db
              .select({ vehicleId: vehicles.id, url: vehicleMedia.url })
              .from(vehicles)
              .innerJoin(vehicleMedia, and(eq(vehicleMedia.vehicleId, vehicles.id), eq(vehicleMedia.position, curated.position)))
              .where(and(base, eq(vehicles.slug, curated.slug)))
              .limit(1)
          : Promise.resolve([]),
      ]);
      return { ...d, count: n, covers: pick ? [pick, ...covers] : covers };
    }),
  );

  // A car can qualify for two tiles; each tile takes the best vehicle no
  // earlier tile has used, so no photograph appears twice.
  const used = new Set<string>();
  return candidates
    .filter((c) => c.count > 0)
    .map((c) => {
      const pick = c.covers.find((cv) => !used.has(cv.vehicleId)) ?? c.covers[0];
      if (pick) used.add(pick.vehicleId);
      return { key: c.key, label: c.label, href: c.href, count: c.count, coverUrl: pick?.url ?? null };
    });
}

export interface CatalogueItem {
  slug: string;
  title: string;
  year: number;
  priceMinor: number;
  /** What the buyer puts down on this car: 40% from 2010, 50% for 2008–2009 (lib/drive-plan.ts). */
  depositMinor: number;
  coverUrl: string | null;
}

/**
 * Every vehicle a buyer can drive away today — available (not reserved) and
 * priced — cheapest first. Small enough to send whole to the browser, where
 * the Drive Plan finder answers "what can I afford?" as the buyer types.
 */
export async function drivePlanCatalogue(): Promise<CatalogueItem[]> {
  const rows = await db
    .select()
    .from(vehicles)
    .where(and(eq(vehicles.dealerId, await sabicarsId()), eq(vehicles.status, "available"), sql`${vehicles.priceMinor} IS NOT NULL`, gte(vehicles.year, DRIVE_PLAN.minYear)))
    .orderBy(asc(vehicles.priceMinor));
  return (await withCovers(rows)).map((v) => ({
    slug: v.slug,
    title: vehicleTitle(v),
    year: v.year,
    priceMinor: v.priceMinor!,
    depositMinor: depositMinorFor(v.priceMinor, v.year)!,
    coverUrl: v.cover?.url ?? null,
  }));
}

/** The same catalogue with the shape of each car, for the article quiz that matches cars to a reader's needs. */
export async function catalogueWithShape(): Promise<(CatalogueItem & { body: string | null; segment: string; make: string })[]> {
  const rows = await db
    .select()
    .from(vehicles)
    .where(and(eq(vehicles.dealerId, await sabicarsId()), eq(vehicles.status, "available"), sql`${vehicles.priceMinor} IS NOT NULL`, gte(vehicles.year, DRIVE_PLAN.minYear)))
    .orderBy(asc(vehicles.priceMinor));
  return (await withCovers(rows)).map((v) => ({
    slug: v.slug,
    title: vehicleTitle(v),
    year: v.year,
    priceMinor: v.priceMinor!,
    depositMinor: depositMinorFor(v.priceMinor, v.year)!,
    coverUrl: v.cover?.url ?? null,
    body: v.body,
    segment: v.segment,
    make: v.make,
  }));
}

/**
 * normaliseName in lib/matching.ts, in SQL, step for step: lower case, bracketed chassis codes dropped,
 * "Humer", "Mercedez" and "Landcruiser" mended, letters and digits pulled apart. The patterns and
 * replacements travel as parameters, so nothing in them is SQL.
 */
function normalisedName(expr: SQL): SQL {
  let s = sql`lower(${expr})`;
  const steps: [string, string][] = [
    ["\\([^)]*\\)", " "],
    ["humm?er", "hummer"],
    ["mercedez", "mercedes"],
    ["landcruiser", "land cruiser"],
    ["([a-z])([0-9])", "\\1 \\2"],
    ["([0-9])([a-z])", "\\1 \\2"],
  ];
  for (const [pattern, replacement] of steps) s = sql`regexp_replace(${s}, ${pattern}, ${replacement}, 'g')`;
  return s;
}

/**
 * Vehicles for sale now that answer a Sourcing Desk request: lib/matching.ts's matchLevel, in SQL, so it runs
 * over the whole inventory (scripts/verify-matching-sql.mts proves the two pick the same cars). `exact` is
 * what the buyer asked for; `close` has every word but another version, fuel or gearbox (a Hummer 1 or 3 for
 * a Hummer 2), offered as an alternative and never called a match (audit, 9 November 2026). Available cars
 * only: a reserved car is not on offer to this buyer, and the desk's engine (lib/sourcing-engine.ts) offers
 * available cars only.
 */
export async function stockMatching(
  wanted: string,
  yearFrom: number | null,
  budgetMaxMinor: number | null,
  limit = 4,
): Promise<{ exact: VehicleWithCover[]; close: VehicleWithCover[] }> {
  const want = readWant(wanted);
  if (!wantsSomething(want)) return { exact: [], close: [] };
  const name = normalisedName(sql`${vehicles.make} || ' ' || ${vehicles.model}`);
  const model = normalisedName(sql`${vehicles.model}`);
  // Words are [a-z0-9] only (nameWords splits on everything else), so they are safe inside a pattern.
  const standsAlone = (expr: SQL, w: string) => sql`${expr} ~ ${`(^|[^a-z0-9])${w}($|[^a-z0-9])`}`;
  // hasWord in lib/matching.ts: from three letters a named word may start a longer word ("merc"); shorter, it is a whole word ("es").
  const startsAWord = (expr: SQL, w: string) => (mayBePrefix(w) ? sql`${expr} ~ ${`(^|[^a-z0-9])${w}`}` : standsAlone(expr, w));
  // fits in lib/matching.ts: a listing that does not record the field is not ruled out by it.
  // drizzle sends a list as one parameter per value in brackets, so IN takes it as it comes.
  type Field = typeof vehicles.body | typeof vehicles.fuel | typeof vehicles.transmission;
  const fits = (column: Field, wanted: string[] | null) => (wanted ? sql`(${column} IS NULL OR ${column}::text IN ${wanted})` : undefined);
  // shown in lib/matching.ts: exact needs the field filled in and right. IS NOT NULL AND ... is FALSE, never NULL, so NOT (...) below holds.
  const shown = (column: Field, wanted: string[] | null) => (wanted ? sql`(${column} IS NOT NULL AND ${column}::text IN ${wanted})` : undefined);
  const common = [
    eq(vehicles.dealerId, await sabicarsId()),
    eq(vehicles.status, "available"),
    fits(vehicles.body, want.bodies),
    ...want.named.map((w) => startsAWord(name, w)),
    yearFrom ? gte(vehicles.year, yearFrom) : undefined,
    budgetMaxMinor ? lte(vehicles.priceMinor, budgetMaxMinor) : undefined,
  ];
  const version = [
    ...want.pinned.map((w) => standsAlone(name, w)),
    shown(vehicles.body, want.bodies),
    shown(vehicles.fuel, want.fuels),
    shown(vehicles.transmission, want.gearboxes),
  ].filter((c): c is SQL => c !== undefined);
  const exact = await db
    .select()
    .from(vehicles)
    .where(and(...common, ...version))
    .orderBy(desc(vehicles.year), asc(vehicles.priceMinor))
    .limit(limit);
  // Close only when the buyer named the model, not only the make: a GLC is not "close" to a C-Class.
  const close =
    version.length && want.named.length
      ? await db
          .select()
          .from(vehicles)
          .where(and(...common, sql`NOT (${and(...version)})`, or(...want.named.map((w) => startsAWord(model, w)))))
          .orderBy(desc(vehicles.year), asc(vehicles.priceMinor))
          .limit(limit)
      : [];
  return { exact: await withCovers(exact), close: await withCovers(close) };
}

/**
 * The Toyota Hiace high-roof — the "Hummer bus" (spelt "Humer" in some
 * listings) — Sabicars' signature vehicle, then any other Hiace. Hummers first.
 */
export async function hummerBuses(): Promise<VehicleWithCover[]> {
  const isHummer = sql`${vehicles.model} ~* 'hum+er'`;
  const rows = await db
    .select()
    .from(vehicles)
    .where(and(eq(vehicles.dealerId, await sabicarsId()), inArray(vehicles.status, [...LISTED]), sql`(${isHummer} OR ${vehicles.model} ILIKE '%hiace%')`))
    .orderBy(desc(isHummer), desc(vehicles.year), asc(vehicles.priceMinor));
  return withCovers(rows);
}

const recentlySoldFromCache = unstable_cache(
  async (limit: number): Promise<CardVehicle[]> => {
    const rows = await db
      .select()
      .from(vehicles)
      .where(and(eq(vehicles.dealerId, await sabicarsId()), eq(vehicles.status, "sold"), gte(vehicles.soldAt, new Date(Date.now() - 90 * 86_400_000))))
      .orderBy(desc(vehicles.soldAt))
      .limit(limit);
    return (await withCovers(rows)).map(toCard);
  },
  ["recently-sold"],
  { revalidate: STOCK_SECONDS, tags: [TAGS.inventory] },
);

/**
 * What Sabicars sold lately — proof that stock moves and that buyers trust
 * the showroom. Only the last 90 days, so it never shows a stale list.
 * Shown under the inventory, so it is read from the data cache.
 */
export async function recentlySold(limit = 6): Promise<CardVehicle[]> {
  return (await recentlySoldFromCache(limit)).map(reviveCard);
}

/* ── Today at the park ─────────────────────────────────────────────────── */

const DAY_MS = 86_400_000;

/** A car that came in this week: the card and the day it was listed. */
export type ArrivalCard = CardVehicle & { listedAt: Date };
/** A car whose price was cut this week, with the line the platform announced it with ("Now ₦X, down from ₦Y."). */
export type PriceDropCard = CardVehicle & { line: string; droppedAt: Date };

/** Cars listed in the last `days` days, newest first. A legacy car with no listing date counts from the day it was created. */
export async function arrivedThisWeek(days = 7, limit = 8): Promise<ArrivalCard[]> {
  const since = new Date(Date.now() - days * DAY_MS).toISOString();
  const listedAt = sql`coalesce(${vehicles.publishedAt}, ${vehicles.createdAt})`;
  const rows = await db
    .select()
    .from(vehicles)
    .where(and(eq(vehicles.dealerId, await sabicarsId()), inArray(vehicles.status, [...LISTED]), sql`${listedAt} >= ${since}::timestamptz`))
    .orderBy(desc(listedAt))
    .limit(limit);
  return (await withCovers(rows)).map((v) => ({ ...toCard(v), listedAt: v.publishedAt ?? v.createdAt }));
}

/**
 * Cars whose price was cut in the last `days` days. The platform posts a notification for every
 * cut (notifications.ts), so those posts are the record: the newest post per car, for cars still
 * on sale.
 */
export async function priceDropsThisWeek(days = 7, limit = 6): Promise<PriceDropCard[]> {
  const dealerId = await sabicarsId();
  const since = new Date(Date.now() - days * DAY_MS).toISOString();
  const posts = await db
    .select({ vehicleId: notifications.vehicleId, line: notifications.message, at: notifications.createdAt })
    .from(notifications)
    .where(and(eq(notifications.dealerId, dealerId), eq(notifications.kind, "price_drop"), sql`${notifications.createdAt} >= ${since}::timestamptz`))
    .orderBy(desc(notifications.createdAt))
    .limit(limit * 4);
  const latest = new Map<string, { line: string; at: Date }>();
  for (const p of posts) if (p.vehicleId && !latest.has(p.vehicleId)) latest.set(p.vehicleId, { line: p.line, at: p.at });
  if (!latest.size) return [];
  const rows = await db
    .select()
    .from(vehicles)
    .where(and(eq(vehicles.dealerId, dealerId), eq(vehicles.status, "available"), inArray(vehicles.id, [...latest.keys()])));
  const cards = (await withCovers(rows)).map((v) => {
    const post = latest.get(v.id)!;
    return { ...toCard(v), line: post.line, droppedAt: post.at };
  });
  return cards.sort((a, b) => b.droppedAt.getTime() - a.droppedAt.getTime()).slice(0, limit);
}

/** Vehicles on a visitor's shortlist, in the order they saved them. Sold cars stay, marked sold. */
export async function vehiclesBySlugs(slugs: string[]): Promise<VehicleWithCover[]> {
  if (!slugs.length) return [];
  const rows = await db
    .select()
    .from(vehicles)
    .where(and(eq(vehicles.dealerId, await sabicarsId()), inArray(vehicles.slug, slugs), inArray(vehicles.status, [...HAS_PAGE])));
  const order = new Map(slugs.map((s, i) => [s, i]));
  return withCovers(rows.sort((a, b) => (order.get(a.slug) ?? 0) - (order.get(b.slug) ?? 0)));
}

/* ── Search landing pages ─────────────────────────────────────────────── */

export interface TermStock extends Term {
  inStock: number;
  fromMinor: number | null;
  /** False when everything behind the term is a bus or a truck: "Volvo vehicles", but "Toyota cars". */
  cars: boolean;
}

const NOT_CARS: readonly (string | null)[] = ["bus", "van", "truck", "pickup"];

/*
 * The site footer lists these on every page, so on a page rendered for each
 * visitor they would otherwise be read once per visitor. They hold no Dates,
 * so nothing needs reviving.
 *
 * Kept for an hour rather than a minute: a cached read lowers the refresh
 * time of every pre-built page that makes it to its own, and the footer is
 * on all of them — a minute here would rebuild every article, comparison and
 * car page every minute. Nothing waits for the hour: every stock change goes
 * through refreshPublicPages(), which expires TAGS.inventory at once.
 */
const searchTermsFromCache = unstable_cache(
  async (): Promise<TermStock[]> => {
    const rows = await db
      .select({ make: vehicles.make, model: vehicles.model, status: vehicles.status, priceMinor: vehicles.priceMinor, body: vehicles.body })
      .from(vehicles)
      .where(and(eq(vehicles.dealerId, await sabicarsId()), inArray(vehicles.status, [...HAS_PAGE])));
    const terms = new Map<string, TermStock>();
    for (const r of rows) {
      for (const t of [termFor(r.make, null), termFor(r.make, modelFamily(r.make, r.model))]) {
        const entry = terms.get(t.slug) ?? { ...t, inStock: 0, fromMinor: null, cars: false };
        if (!NOT_CARS.includes(r.body)) entry.cars = true;
        if (r.status !== "sold") {
          entry.inStock++;
          if (r.priceMinor && (entry.fromMinor === null || r.priceMinor < entry.fromMinor)) entry.fromMinor = r.priceMinor;
        }
        terms.set(t.slug, entry);
      }
    }
    return [...terms.values()].sort((a, b) => b.inStock - a.inStock || a.label.localeCompare(b.label));
  },
  ["search-terms-2"],
  { revalidate: 3600, tags: [TAGS.terms] },
);

/**
 * Every make and model family Sabicars has sold or is selling, with what is in
 * stock now. A family that sells out keeps its page (people still search for
 * it, and the Sourcing Desk can take the request) but leaves the sitemap.
 */
export const searchTerms = cache((): Promise<TermStock[]> => searchTermsFromCache());

/** The listed vehicles a search term covers, newest first. Read once a page: its title and its list both need them. */
export const vehiclesForTerm = cache(async (term: Term): Promise<VehicleWithCover[]> => {
  const rows = await db
    .select()
    .from(vehicles)
    .where(and(eq(vehicles.dealerId, await sabicarsId()), inArray(vehicles.status, [...LISTED]), eq(vehicles.make, term.make)))
    .orderBy(desc(vehicles.isFeatured), desc(vehicles.year), asc(vehicles.priceMinor));
  const matching = term.family ? rows.filter((v) => modelFamily(v.make, v.model) === term.family) : rows;
  return withCovers(matching);
});

/** Every listed vehicle with all its photographs, for the sitemap (Google Images reads them from there). */
export async function sitemapVehicles(): Promise<{ slug: string; make: string; model: string; updatedAt: Date; photos: string[] }[]> {
  const rows = await db
    .select({ slug: vehicles.slug, make: vehicles.make, model: vehicles.model, updatedAt: vehicles.updatedAt, url: vehicleMedia.url, photoAt: vehicleMedia.createdAt, position: vehicleMedia.position })
    .from(vehicles)
    .leftJoin(vehicleMedia, and(eq(vehicleMedia.vehicleId, vehicles.id), eq(vehicleMedia.kind, "photo")))
    .where(and(eq(vehicles.dealerId, await sabicarsId()), inArray(vehicles.status, [...LISTED])))
    .orderBy(vehicles.slug, vehicleMedia.position);
  const bySlug = new Map<string, { slug: string; make: string; model: string; updatedAt: Date; photos: string[] }>();
  for (const r of rows) {
    const entry = bySlug.get(r.slug) ?? { slug: r.slug, make: r.make, model: r.model, updatedAt: r.updatedAt, photos: [] };
    if (r.url) entry.photos.push(r.url);
    // A new photograph changes the page as much as a new price does.
    if (r.photoAt && r.photoAt > entry.updatedAt) entry.updatedAt = r.photoAt;
    bySlug.set(r.slug, entry);
  }
  return [...bySlug.values()];
}

/** A car a partner can share: what the "Cars to share" page shows, and every photo, in order. */
export interface ShareCar {
  slug: string;
  title: string;
  year: number;
  priceMinor: number | null;
  /** For the filter chips, the way the homepage tiles group stock. */
  group: "suvs" | "cars" | "buses" | "trucks" | "other";
  /** The stored photo addresses, cover first. */
  photos: string[];
}

/**
 * Every car on sale, newest first, with all its photos: what a Refer & Earn
 * partner shares (/partner/cars). Reserved cars are left out, so nobody is
 * sent after a car that is already held for someone else.
 */
export async function shareCatalogue(): Promise<ShareCar[]> {
  const listedAt = sql`coalesce(${vehicles.publishedAt}, ${vehicles.createdAt})`;
  const rows = await db
    .select({
      slug: vehicles.slug,
      year: vehicles.year,
      make: vehicles.make,
      model: vehicles.model,
      priceMinor: vehicles.priceMinor,
      body: vehicles.body,
      url: vehicleMedia.url,
    })
    .from(vehicles)
    .leftJoin(vehicleMedia, and(eq(vehicleMedia.vehicleId, vehicles.id), eq(vehicleMedia.kind, "photo")))
    .where(and(eq(vehicles.dealerId, await sabicarsId()), eq(vehicles.status, "available")))
    .orderBy(desc(listedAt), vehicles.slug, vehicleMedia.position);
  const bySlug = new Map<string, ShareCar>();
  for (const r of rows) {
    let car = bySlug.get(r.slug);
    if (!car) {
      const body = r.body as string | null;
      const group: ShareCar["group"] =
        body === "suv" ? "suvs" : body === "bus" ? "buses" : body === "truck" ? "trucks" : body && (CAR_BODIES as readonly string[]).includes(body) ? "cars" : "other";
      car = { slug: r.slug, title: vehicleTitle(r), year: r.year, priceMinor: r.priceMinor, group, photos: [] };
      bySlug.set(r.slug, car);
    }
    if (r.url) car.photos.push(r.url);
  }
  return [...bySlug.values()];
}

/** What the Drive Plan button needs about a vehicle a buyer can still buy. */
export async function vehicleForDrivePlan(id: string): Promise<{ id: string; dealerId: string; slug: string; title: string; autochekUrl: string | null } | null> {
  const [v] = await db
    .select()
    .from(vehicles)
    .where(and(eq(vehicles.id, id), eq(vehicles.dealerId, await sabicarsId()), inArray(vehicles.status, [...LISTED])))
    .limit(1);
  return v ? { id: v.id, dealerId: v.dealerId, slug: v.slug, title: vehicleTitle(v), autochekUrl: v.autochekUrl } : null;
}

/** The settings row that holds the homepage hero video link (set from Admin → Audience). */
export const HERO_VIDEO_KEY = "hero_video_url";

/**
 * The homepage hero video, when staff have set one (YouTube link or direct video file), and how many seconds it plays
 * before the slides come back (lib/hero-video.ts: 20 unless a manager chose another number).
 */
export async function heroVideo(): Promise<{ url: string | null; seconds: number }> {
  const rows = await db
    .select({ key: settings.key, value: settings.value })
    .from(settings)
    .where(and(eq(settings.dealerId, await sabicarsId()), inArray(settings.key, [HERO_VIDEO_KEY, HERO_VIDEO_SECONDS_KEY])));
  const link = rows.find((r) => r.key === HERO_VIDEO_KEY)?.value;
  return {
    url: typeof link === "string" && link.trim() ? link.trim() : null,
    seconds: readVideoSeconds(rows.find((r) => r.key === HERO_VIDEO_SECONDS_KEY)?.value),
  };
}

/** The settings row that holds the owner's car for each hero slide (set from Admin → Audience; lib/hero-slides.ts). */
export const HERO_SLIDES_KEY = "hero_slides";

/** A car may stand on a hero slide while it is on the site, or sold: a sold car is shown as sold. */
const HERO_PICKABLE = [...LISTED, "sold"] as const;

/** The owner's picks as stored: a slug for each slide that has one. */
export async function heroPickSlugs(): Promise<HeroPickSlugs> {
  const [row] = await db
    .select({ value: settings.value })
    .from(settings)
    .where(and(eq(settings.dealerId, await sabicarsId()), eq(settings.key, HERO_SLIDES_KEY)))
    .limit(1);
  return readHeroPicks(row?.value);
}

/**
 * The car the owner chose for each hero slide, for the home page. A pick that
 * no longer holds (the car was unlisted, lost its photo, or sold while on a
 * slide about buying it) is left out, and the slide takes a car by itself.
 */
export async function heroPicks(): Promise<Partial<Record<HeroSlideKey, VehicleWithCover>>> {
  const slugs = await heroPickSlugs();
  const wanted = [...new Set(Object.values(slugs))];
  if (!wanted.length) return {};
  const rows = await db
    .select()
    .from(vehicles)
    .where(and(eq(vehicles.dealerId, await sabicarsId()), inArray(vehicles.slug, wanted), inArray(vehicles.status, [...HERO_PICKABLE])));
  const bySlug = new Map((await withCovers(rows)).map((v) => [v.slug, v]));
  const out: Partial<Record<HeroSlideKey, VehicleWithCover>> = {};
  for (const key of HERO_SLIDE_KEYS) {
    const v = slugs[key] ? bySlug.get(slugs[key]) : undefined;
    if (v && !heroPickProblem(key, { status: v.status, model: v.model, year: v.year, priceMinor: v.priceMinor, hasCover: Boolean(v.cover) })) out[key] = v;
  }
  return out;
}

/** Every car that could stand on a hero slide, for the admin's lists: cars on the site first, then sold ones, each by name. */
export async function heroPickOptions(dealerId: string): Promise<{ slug: string; label: string; status: string; model: string; year: number; priceMinor: number | null }[]> {
  const rows = await db
    .select({ slug: vehicles.slug, year: vehicles.year, make: vehicles.make, model: vehicles.model, status: vehicles.status, priceMinor: vehicles.priceMinor })
    .from(vehicles)
    .innerJoin(vehicleMedia, and(eq(vehicleMedia.vehicleId, vehicles.id), eq(vehicleMedia.position, 0), eq(vehicleMedia.kind, "photo")))
    .where(and(eq(vehicles.dealerId, dealerId), inArray(vehicles.status, [...HERO_PICKABLE])))
    .orderBy(sql`${vehicles.status} = 'sold'`, asc(vehicles.make), asc(vehicles.model), desc(vehicles.year));
  return rows.map((r) => ({ slug: r.slug, label: `${r.year} ${r.make} ${r.model}${r.status === "sold" ? " (sold)" : r.status === "reserved" ? " (reserved)" : ""}`, status: r.status, model: r.model, year: r.year, priceMinor: r.priceMinor }));
}

/* ── Inventory search ──────────────────────────────────────────────────── */

type Facet = "make" | "body" | "segment";

/** Where a searched word is looked for: what a car is called, what it is, its colour, and its page's address. */
const SEARCHED = sql`lower(concat_ws(' ', ${vehicles.make}, ${vehicles.model}, ${vehicles.trim}, ${vehicles.exteriorColour}, ${vehicles.body}::text, ${vehicles.slug}))`;

/** One searched word, or any of the words it stands for, anywhere in SEARCHED; "es350" finds the "ES 350" too. */
function searchedWord(alternatives: string[]): SQL {
  return or(
    ...alternatives.flatMap((w) => [
      sql`${SEARCHED} LIKE ${`%${w.replace(/[\\%_]/g, (c) => `\\${c}`)}%`}`,
      sql`regexp_replace(${SEARCHED}, '[^a-z0-9]+', '', 'g') LIKE ${`%${w.replace(/[^a-z0-9]+/g, "")}%`}`,
    ]),
  )!;
}

/**
 * The filters with the search box read into them (lib/search-text.ts): a budget, a deposit or "tokunbo" typed there
 * counts as if chosen, unless the buyer chose one in its own box; years, seats and the words left are returned to match.
 */
function withSearch(chosen: InventoryFilters) {
  if (!chosen.q) return { f: chosen, years: [] as number[], words: [] as string[][], minSeats: null as number | null };
  const s = readSearch(chosen.q);
  const f: InventoryFilters = { ...chosen };
  if (!f.condition && s.condition) f.condition = s.condition;
  if (!f.minPrice && !f.maxPrice && s.maxPrice) f.maxPrice = s.maxPrice;
  if (!f.maxDeposit && s.maxDeposit) f.maxDeposit = s.maxDeposit;
  return { f, years: s.years, words: s.words, minSeats: s.minSeats };
}

function filterConditions(dealerId: string, chosen: InventoryFilters, omit: Facet[] = []): SQL[] {
  const { f, years, words, minSeats } = withSearch(chosen);
  const where: SQL[] = [eq(vehicles.dealerId, dealerId), inArray(vehicles.status, [...LISTED])];
  if (years.length) where.push(inArray(vehicles.year, years));
  if (minSeats) where.push(gte(vehicles.seats, minSeats));
  for (const alternatives of words) where.push(searchedWord(alternatives));
  if (f.body && !omit.includes("body")) where.push(f.body === "car" ? inArray(vehicles.body, [...CAR_BODIES]) : eq(vehicles.body, f.body));
  if (f.segment && !omit.includes("segment")) where.push(eq(vehicles.segment, f.segment));
  if (f.make && !omit.includes("make")) where.push(eq(vehicles.make, f.make));
  if (f.condition) where.push(eq(vehicles.condition, f.condition));
  if (f.minPrice) where.push(gte(vehicles.priceMinor, f.minPrice * 100));
  if (f.maxPrice) where.push(lte(vehicles.priceMinor, f.maxPrice * 100));
  if (f.maxDeposit) {
    // Each car at its own tier, rounded to whole naira exactly as depositMinorFor() does, and available
    // only (a reserved car cannot go on the plan today), so this list and the Drive Plan finder agree
    // car for car. A car with no price has no deposit: excluded.
    where.push(eq(vehicles.status, "available"));
    // The tier constants are inlined (sql.raw) rather than bound: Postgres types a bound parameter inside CASE as text.
    const n = (x: number) => sql.raw(String(x));
    const bps = sql`(CASE WHEN ${vehicles.year} >= ${n(DRIVE_PLAN.standardYear)} THEN ${n(DRIVE_PLAN.standardDepositBps)} ELSE ${n(DRIVE_PLAN.olderDepositBps)} END)`;
    where.push(gte(vehicles.year, DRIVE_PLAN.minYear), sql`round((${vehicles.priceMinor} * ${bps}) / 1000000.0) <= ${f.maxDeposit}::bigint`);
  }
  return where;
}

const ORDER: Record<InventoryFilters["sort"], SQL[]> = {
  // Price on request sorts last whichever way prices run — it is not "cheapest".
  newest: [desc(vehicles.createdAt)],
  price_asc: [sql`${vehicles.priceMinor} ASC NULLS LAST`, desc(vehicles.createdAt)],
  price_desc: [sql`${vehicles.priceMinor} DESC NULLS LAST`, desc(vehicles.createdAt)],
  year_desc: [desc(vehicles.year), desc(vehicles.createdAt)],
};

export interface InventoryResult {
  /** Cards, not full rows: this is kept in the data cache, and a card is all the grid shows. */
  vehicles: CardVehicle[];
  total: number;
  page: number;
  pages: number;
  /** Counts that ignore their own filter, so choosing "Lexus" still shows how many Toyotas there are. */
  makes: { make: string; count: number }[];
  bodies: { body: NonNullable<Vehicle["body"]>; count: number }[];
  /** What "All" would show: every type, including vehicles whose body type is not yet recorded. */
  allTypesCount: number;
}

async function queryInventory(f: InventoryFilters): Promise<InventoryResult> {
  const dealerId = await sabicarsId();
  const where = and(...filterConditions(dealerId, f));

  const [[{ total }], [{ allTypesCount }], rows, makes, bodies] = await Promise.all([
    db.select({ total: count() }).from(vehicles).where(where),
    db
      .select({ allTypesCount: count() })
      .from(vehicles)
      .where(and(...filterConditions(dealerId, f, ["body", "segment"]))),
    db
      .select()
      .from(vehicles)
      .where(where)
      .orderBy(...ORDER[f.sort])
      .limit(PAGE_SIZE)
      .offset((f.page - 1) * PAGE_SIZE),
    db
      .select({ make: vehicles.make, count: count() })
      .from(vehicles)
      .where(and(...filterConditions(dealerId, f, ["make"])))
      .groupBy(vehicles.make)
      .orderBy(desc(count()), asc(vehicles.make)),
    db
      .select({ body: vehicles.body, count: count() })
      .from(vehicles)
      .where(and(...filterConditions(dealerId, f, ["body"]), sql`${vehicles.body} IS NOT NULL`))
      .groupBy(vehicles.body)
      .orderBy(desc(count())),
  ]);

  return {
    vehicles: (await withCovers(rows)).map(toCard),
    total,
    page: f.page,
    pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    makes,
    bodies: bodies.filter((b): b is { body: NonNullable<Vehicle["body"]>; count: number } => b.body !== null),
    allTypesCount,
  };
}

/**
 * The cache key for a set of filters: the same filters always make the same
 * key, whatever order the link listed them in, and a filter that is not set
 * is left out rather than written as null.
 */
function filtersKey(f: InventoryFilters): string {
  const set = Object.entries(f).filter(([, v]) => v !== undefined && v !== null);
  return JSON.stringify(Object.fromEntries(set.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))));
}

const inventoryFromCache = unstable_cache((key: string) => queryInventory(JSON.parse(key) as InventoryFilters), ["inventory-search"], {
  revalidate: STOCK_SECONDS,
  tags: [TAGS.inventory],
});

/**
 * Lookups already under way in this server instance, by key. When a crowd
 * arrives just as an entry has been expired (a staff save), the first visitor
 * refills it and everyone else in this instance waits for that one answer,
 * instead of each running the same dozen queries.
 */
const inFlight = new Map<string, ReturnType<typeof inventoryFromCache>>();

/** One view of the inventory — a page of cars and the counts beside it — read from the data cache. */
export async function searchInventory(f: InventoryFilters): Promise<InventoryResult> {
  const key = filtersKey(f);
  let pending = inFlight.get(key);
  if (!pending) {
    pending = inventoryFromCache(key).finally(() => inFlight.delete(key));
    inFlight.set(key, pending);
  }
  const result = await pending;
  return { ...result, vehicles: result.vehicles.map(reviveCard) };
}

/* ── A single vehicle ──────────────────────────────────────────────────── */

export interface VehicleDetail {
  vehicle: Vehicle;
  media: VehicleMedia[];
  location: { name: string; addressLine1: string; addressLine2: string | null; city: string } | null;
}

/**
 * Wrapped in React's cache so generateMetadata and the page share one query
 * per request rather than hitting the database twice.
 */
export const vehicleBySlug = cache(async (slug: string): Promise<VehicleDetail | null> => {
  const [vehicle] = await db
    .select()
    .from(vehicles)
    .where(and(eq(vehicles.dealerId, await sabicarsId()), eq(vehicles.slug, slug), inArray(vehicles.status, [...HAS_PAGE])))
    .limit(1);
  if (!vehicle) return null;

  const [media, [location]] = await Promise.all([
    db.select().from(vehicleMedia).where(eq(vehicleMedia.vehicleId, vehicle.id)).orderBy(asc(vehicleMedia.position)),
    vehicle.locationId
      ? db
          .select({ name: locations.name, addressLine1: locations.addressLine1, addressLine2: locations.addressLine2, city: locations.city })
          .from(locations)
          .where(eq(locations.id, vehicle.locationId))
          .limit(1)
      : Promise.resolve([undefined]),
  ]);
  return { vehicle, media, location: location ?? null };
});

/** Same shape of vehicle first, then the same segment — what a buyer of this car would also consider. */
export async function similarVehicles(v: Vehicle, limit = 3): Promise<VehicleWithCover[]> {
  const rows = await db
    .select()
    .from(vehicles)
    .where(and(eq(vehicles.dealerId, v.dealerId), inArray(vehicles.status, [...LISTED]), ne(vehicles.id, v.id)))
    .orderBy(
      sql`CASE WHEN ${vehicles.body} = ${v.body} THEN 0 WHEN ${vehicles.segment} = ${v.segment} THEN 1 ELSE 2 END`,
      sql`abs(coalesce(${vehicles.priceMinor}, 0) - ${v.priceMinor ?? 0})`,
    )
    .limit(limit);
  return withCovers(rows);
}

/**
 * Everything on sale, cheapest first, with covers: what Ask Sabicars knows and
 * the pool comparisons are drawn from. Full rows — server-side only; anything
 * sent to a browser goes through a narrower shape.
 */
export async function listedVehicles(): Promise<VehicleWithCover[]> {
  const rows = await db
    .select()
    .from(vehicles)
    .where(and(eq(vehicles.dealerId, await sabicarsId()), inArray(vehicles.status, [...LISTED])))
    .orderBy(sql`${vehicles.priceMinor} asc nulls last`, asc(vehicles.slug));
  return withCovers(rows);
}

/** One car on sale, by id: for checking a choice a form sent back, such as the car someone wants to trade towards. */
export async function listedVehicleById(dealerId: string, id: string): Promise<Vehicle | null> {
  const [row] = await db
    .select()
    .from(vehicles)
    .where(and(eq(vehicles.id, id), eq(vehicles.dealerId, dealerId), inArray(vehicles.status, [...LISTED])))
    .limit(1);
  return row ?? null;
}

/**
 * True only when every car on sale has a fresh, published Sabicars Verified
 * report: the one condition under which the homepage may say "Every car
 * verified".
 */
export async function everyListedCarVerified(): Promise<boolean> {
  const listed = await listedVehicles();
  return listed.length > 0 && listed.every((v) => v.verification?.fresh);
}

/** Vehicles by slug that still have a page (listed or sold), in the order asked. */
export async function vehiclesWithPages(slugs: string[]): Promise<VehicleWithCover[]> {
  if (!slugs.length) return [];
  const rows = await db
    .select()
    .from(vehicles)
    .where(and(eq(vehicles.dealerId, await sabicarsId()), inArray(vehicles.slug, slugs), inArray(vehicles.status, [...HAS_PAGE])));
  const found = await withCovers(rows);
  return slugs.map((s) => found.find((v) => v.slug === s)).filter((v): v is VehicleWithCover => Boolean(v));
}

/**
 * The addresses of the cars on sale, newest listing first — the order the
 * inventory opens in. With a limit, only that many: the car pages worth
 * building at deploy, before anyone has asked for them.
 */
export async function listedVehicleSlugs(limit?: number): Promise<{ slug: string; updatedAt: Date }[]> {
  const query = db
    .select({ slug: vehicles.slug, updatedAt: vehicles.updatedAt })
    .from(vehicles)
    .where(and(eq(vehicles.dealerId, await sabicarsId()), inArray(vehicles.status, [...LISTED])))
    .orderBy(desc(vehicles.createdAt), asc(vehicles.slug))
    .$dynamic();
  return limit ? query.limit(limit) : query;
}
