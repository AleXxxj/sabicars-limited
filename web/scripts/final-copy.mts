#!/usr/bin/env node
/**
 * The final copy from the old site, on switch day (docs/LAUNCH.md B.1).
 *
 * It brings over only what is new on the old site since the last copy, and changes a car only if the old admin changed
 * it since, so nothing decided on the new platform is undone. scripts/import-legacy.mts copies everything over, every
 * time, and would undo it (checked 28 November 2026): the six-car featured row (the old admin marks 25 featured), the
 * hero's cars, photo order set on the new side (the Hummer 2), enquiries already handled in the new inbox, unsubscribes,
 * and the hero video. Do not run that one again.
 *
 *   node --env-file=.env.local --env-file=.env.live --import tsx scripts/final-copy.mts           # the plan: writes nothing
 *   node --env-file=.env.local --env-file=.env.live --import tsx scripts/final-copy.mts --apply   # on the owner's go
 *
 * The old database (LEGACY_MONGO_URI) is only read, with find(). The new one (DIRECT_URL, else DATABASE_URL) is read in
 * a read-only transaction for the plan, and written in one transaction with --apply: all of it lands, or none. The plan
 * is printed and written to .data/final-copy-plan.md either way.
 *
 * "Since the last copy" is the time of the newest legacy_import row in audit_log (the copy of 19 October 2026). This
 * run writes one too, so a second --apply finds nothing new to do.
 *
 * What it does:
 * - A car on the old site only: added, with its photos, never into the featured row or the hero (staff choose those
 *   in the new admin; the plan says which the old admin had marked).
 * - A car on both that the old admin changed since the last copy: its details follow the old admin, with the
 *   new platform's own corrections (src/content/listing-corrections.json) applied again, as the import does; only
 *   what that really changes is written. Marked sold there, it is sold here; a car sold, reserved or hidden here stays
 *   so. Its photos are replaced only if photos were added or taken away there; the same photos in another order keep
 *   the order set here. Featured and hero marks, and its address, never change. A car changed in the new admin too
 *   since the last copy is not touched: it is listed, to be settled by a person.
 * - A car gone from the old site that is for sale here: hidden (unlisted), as the import does.
 * - Enquiries, reviews and newsletter sign-ups made on the old site since the last copy: added. One whose email has
 *   already signed up here is left as it is, so an unsubscribe here is kept.
 * - New blog posts, comments or What's new posts on the old site: only listed in the plan, to be added by hand.
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { MongoClient, type Document } from "mongodb";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { and, desc, eq, inArray } from "drizzle-orm";
import * as schema from "../src/db/schema";
import { normaliseLegacyCar, slugify, tidy, type LegacyCar, type Normalised } from "../src/lib/legacy/normalise";
import { formatNaira } from "../src/lib/money";

const apply = process.argv.includes("--apply");

/** Field corrections made on the new platform: re-applied to a car the old admin changed, as the import does. */
const CORRECTIONS: { legacyId: string; vehicle: string; fields: Record<string, [unknown, unknown]> }[] = JSON.parse(
  readFileSync(new URL("../src/content/listing-corrections.json", import.meta.url), "utf8"),
);

const mongoUri = process.env.LEGACY_MONGO_URI;
const url = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!mongoUri || !url) {
  console.error("Set LEGACY_MONGO_URI (in .env.local) and DIRECT_URL or DATABASE_URL (the live ones are in .env.live).");
  process.exit(1);
}
if (/:6543\b/.test(url)) {
  console.error("That is the transaction pooler (port 6543). Use the direct or session address (port 5432).");
  process.exit(1);
}

// ── The old site, read ─────────────────────────────────────────────────────────
const mongo = new MongoClient(mongoUri, { readPreference: "secondaryPreferred" });
await mongo.connect();
const legacy = mongo.db();
const read = async (name: string): Promise<Document[]> => legacy.collection(name).find({}).toArray();
const [cars, enquiries, reviews, posts, comments, subs, notifs] = await Promise.all([
  read("cars"),
  read("enquiries"),
  read("reviews"),
  read("blogposts"),
  read("comments"),
  read("subscribers"),
  read("notifications"),
]);
await mongo.close();

const idOf = (d: Document) => String(d._id);
const when = (d: Document) => new Date(d.createdAt ?? 0);
const cleaned: Normalised[] = cars.map((c) => normaliseLegacyCar({ ...(c as unknown as LegacyCar), _id: idOf(c) }));
const usable = cleaned.filter((n) => n.vehicle.year);
const carName = (v: { year: number | null; make: string; model: string }) => `${v.year ?? "?"} ${v.make} ${v.model}`;
const naira = (minor: number | null | undefined) => (minor ? formatNaira(minor) : "price on request");
const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/** The car's details as the old admin holds them: everything the import copies, but the marks the new side owns. */
function detailsOf(v: Normalised["vehicle"]) {
  return {
    make: v.make,
    model: v.model,
    year: v.year!,
    body: v.body,
    segment: v.segment,
    condition: v.condition,
    mileageKm: v.mileageKm,
    fuel: v.fuel,
    transmission: v.transmission,
    transmissionDetail: v.transmissionDetail,
    drivetrain: v.drivetrain,
    engine: v.engine,
    horsepower: v.horsepower,
    exteriorColour: v.exteriorColour,
    interiorColour: v.interiorColour,
    seats: v.seats,
    priceMinor: v.priceMinor,
    badge: v.badge,
    description: v.description,
    autochekUrl: v.autochekUrl,
    features: v.features,
  };
}

const photosOf = (vehicleId: string, v: Normalised["vehicle"]) =>
  v.images.map((photo, position) => ({
    vehicleId,
    url: photo,
    position,
    cloudinaryPublicId: photo.match(/\/upload\/(?:v\d+\/)?(.+?)\.[a-z0-9]+$/i)?.[1] ?? null,
    alt: `${v.year} ${v.make} ${v.model} for sale in Lagos${position ? ` — photo ${position + 1}` : ""}`,
  }));

// ── The new platform: the plan, and with --apply the writes, in one transaction ───────────────────────────────────
const client = postgres(url, { max: 1, prepare: false, idle_timeout: 5, connect_timeout: 15 });
const db = drizzle(client, { schema });
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

const lines: string[] = [];
const say = (s = "") => lines.push(s);
const counts: Record<string, number> = {};
const count = (k: string, n = 1) => (counts[k] = (counts[k] ?? 0) + n);

/** Thrown inside the transaction when only planning, so Postgres rolls back whatever a mistake might have written. */
class PlanOnly extends Error {}

async function run(tx: Tx) {
  const [dealer] = await tx.select().from(schema.dealers).where(eq(schema.dealers.slug, "sabicars"));
  if (!dealer) throw new Error("No Sabicars dealer row: this database has never had the first copy (scripts/import-legacy.mts).");
  const D = dealer.id;
  const [location] = await tx.select().from(schema.locations).where(and(eq(schema.locations.dealerId, D), eq(schema.locations.name, "Sabicars showroom")));
  if (!location) throw new Error('No "Sabicars showroom" location: this database has never had the first copy.');
  const [lastRow] = await tx
    .select({ at: schema.auditLog.at })
    .from(schema.auditLog)
    .where(eq(schema.auditLog.entity, "legacy_import"))
    .orderBy(desc(schema.auditLog.at))
    .limit(1);
  if (!lastRow) throw new Error("No earlier copy in audit_log: run scripts/import-legacy.mts for the first copy instead.");
  const last = new Date(lastRow.at);
  const after = (d: Document) => when(d) > last;

  say(`# Final copy from the old site`);
  say();
  say(`${new Date().toISOString()}. ${apply ? "Applied." : "The plan only: nothing was written."} Since the last copy, ${last.toISOString()}.`);

  // Vehicles on the new platform, with their photos in order.
  const rows = await tx.select().from(schema.vehicles).where(eq(schema.vehicles.dealerId, D));
  const byLegacy = new Map(rows.filter((r) => r.legacyId).map((r) => [r.legacyId!, r]));
  const taken = new Set(rows.map((r) => r.slug));
  const media = rows.length
    ? await tx
        .select({ vehicleId: schema.vehicleMedia.vehicleId, url: schema.vehicleMedia.url, position: schema.vehicleMedia.position })
        .from(schema.vehicleMedia)
        .where(and(inArray(schema.vehicleMedia.vehicleId, rows.map((r) => r.id)), eq(schema.vehicleMedia.kind, "photo")))
    : [];
  const photoUrls = new Map<string, string[]>();
  for (const m of [...media].sort((a, b) => a.position - b.position)) photoUrls.set(m.vehicleId, [...(photoUrls.get(m.vehicleId) ?? []), m.url]);

  // 1. Cars on the old site only.
  const fresh = usable.filter((n) => !byLegacy.has(n.vehicle.legacyId));
  say();
  say(`## Cars on the old site only: added (${fresh.length})`);
  for (const { vehicle: v, warnings } of fresh) {
    const marks = [v.isFeatured && "featured in the old admin", v.inHero && "in the old admin's hero"].filter(Boolean);
    say(`- ${carName(v)}, ${naira(v.priceMinor)}, ${v.status === "sold" ? "sold" : "for sale"}, ${v.images.length} photos${marks.length ? ` (${marks.join(", ")}: not here until staff choose it in the new admin)` : ""}`);
    for (const w of warnings) say(`  - to check: ${w}`);
    if (!apply) continue;
    let slug = slugify(v.year, v.make, v.model);
    for (let i = 2, base = slug; taken.has(slug); i++) slug = `${base}-${i}`;
    taken.add(slug);
    const [saved] = await tx
      .insert(schema.vehicles)
      .values({
        ...detailsOf(v),
        dealerId: D,
        legacyId: v.legacyId,
        locationId: location.id,
        slug,
        status: v.status,
        isFeatured: false,
        inHero: false,
        createdAt: v.createdAt,
        updatedAt: v.updatedAt,
        publishedAt: v.createdAt,
        soldAt: v.status === "sold" ? v.updatedAt : null,
      })
      .returning({ id: schema.vehicles.id });
    if (v.images.length) await tx.insert(schema.vehicleMedia).values(photosOf(saved.id, v));
    count("vehicles added");
    count("photos added", v.images.length);
  }

  // 2. Cars on both that the old admin changed since the last copy. What they become is the old admin's details with
  // the new platform's corrections applied again, as the import does (each only while the old admin still holds the
  // value it corrected); only what that changes here is written, and the plan names only that.
  const changed = usable.filter((n) => byLegacy.has(n.vehicle.legacyId) && n.vehicle.updatedAt && new Date(n.vehicle.updatedAt) > last);
  const label = (k: string) => (k === "priceMinor" ? "price" : k === "mileageKm" ? "mileage" : k.replace(/[A-Z]/g, (c) => ` ${c.toLowerCase()}`));
  say();
  say(`## Cars the old admin changed since the last copy (${changed.length})`);
  for (const { vehicle: v } of changed) {
    const row = byLegacy.get(v.legacyId)!;
    const target: Record<string, unknown> = detailsOf(v);
    for (const c of CORRECTIONS.filter((c) => c.legacyId === v.legacyId))
      for (const [field, [was, becomes]] of Object.entries(c.fields)) if (field !== "status" && same(target[field], was)) target[field] = becomes;
    const set: Record<string, unknown> = {};
    const notes: string[] = [];
    for (const [k, val] of Object.entries(target)) {
      if (same((row as Record<string, unknown>)[k], val)) continue;
      set[k] = val;
      notes.push(k === "priceMinor" ? `price ${naira(row.priceMinor)} → ${naira(val as number | null)}` : `${label(k)} changed`);
    }
    if (v.status === "sold" && (row.status === "available" || row.status === "reserved")) {
      set.status = "sold";
      set.soldAt = v.updatedAt;
      notes.push(`marked sold (was ${row.status} here)`);
    } else if (v.status === "available" && row.status !== "available") {
      notes.push(`for sale in the old admin, kept ${row.status} here`);
    }
    // The same photos in another order keep the order set here (the Hummer 2's, 14 November); photos added or
    // taken away in the old admin replace them.
    const before = photoUrls.get(row.id) ?? [];
    const newPhotos = !same([...before].sort(), [...v.images].sort());
    if (newPhotos) notes.push(`photos replaced (${before.length} → ${v.images.length})`);
    else if (!same(before, v.images)) notes.push("photo order kept as set here");
    const writes = Object.keys(set).length > 0 || newPhotos;
    // Changed in the new admin too since the last copy (the 2016 4Runner's re-listing, 30 October): which side is
    // right is a person's call, so it is listed and left as it is.
    const editedHere = row.updatedAt > last;
    if (writes && editedHere) {
      say(`- ${carName(v)}: changed in both admins since the last copy, so left as it is here; check by hand: ${notes.join("; ")}`);
      count("vehicles to check by hand");
      continue;
    }
    say(`- ${carName(v)}: ${notes.length ? notes.join("; ") : "nothing that shows here changed"}`);
    if (!apply || !writes) continue;
    await tx.update(schema.vehicles).set({ ...set, updatedAt: v.updatedAt }).where(eq(schema.vehicles.id, row.id));
    if (newPhotos) {
      await tx.delete(schema.vehicleMedia).where(and(eq(schema.vehicleMedia.vehicleId, row.id), eq(schema.vehicleMedia.kind, "photo")));
      if (v.images.length) await tx.insert(schema.vehicleMedia).values(photosOf(row.id, v));
    }
    count("vehicles updated");
  }

  // 3. Cars gone from the old site that are for sale here.
  const onOld = new Set(cleaned.map((n) => n.vehicle.legacyId));
  const gone = rows.filter((r) => r.legacyId && !onOld.has(r.legacyId) && (r.status === "available" || r.status === "reserved"));
  say();
  say(`## Cars gone from the old site, for sale here: hidden (${gone.length})`);
  for (const r of gone) {
    say(`- ${carName(r)}, ${naira(r.priceMinor)} (${r.status} here)`);
    if (!apply) continue;
    await tx.update(schema.vehicles).set({ status: "unlisted", updatedAt: new Date() }).where(eq(schema.vehicles.id, r.id));
    count("vehicles hidden");
  }

  // 4. Enquiries made on the old site since the last copy.
  const knownLeads = new Set((await tx.select({ id: schema.leads.legacyId }).from(schema.leads)).map((r) => r.id));
  const newEnquiries = enquiries.filter((e) => after(e) && !knownLeads.has(idOf(e)));
  say();
  say(`## Enquiries on the old site since the last copy: added to the inbox (${newEnquiries.length})`);
  for (const e of newEnquiries) {
    const name = tidy(e.name);
    const phone = tidy(e.phone) || null;
    const email = tidy(e.email) || null;
    if (!name || (!phone && !email)) {
      say(`- one of ${when(e).toISOString().slice(0, 10)}: no name, or no way to reply; not added`);
      continue;
    }
    // Not the name or the words: the plan may be shared, and the repository is public.
    say(`- one of ${when(e).toISOString().slice(0, 10)}${e.read ? " (read in the old admin)" : ""}`);
    if (!apply) continue;
    await tx.insert(schema.leads).values({
      dealerId: D,
      legacyId: idOf(e),
      type: "contact",
      channel: "legacy_import",
      status: e.read ? "contacted" : "new",
      name,
      phone,
      email,
      message: [tidy(e.subject), tidy(e.message)].filter(Boolean).join(" — ") || null,
      createdAt: when(e),
    });
    count("enquiries added");
  }

  // 5. Reviews left on the old site since the last copy.
  const knownReviews = new Set((await tx.select({ id: schema.reviews.legacyId }).from(schema.reviews)).map((r) => r.id));
  const newReviews = reviews.filter((r) => after(r) && !knownReviews.has(idOf(r)) && tidy(r.message));
  say();
  say(`## Reviews on the old site since the last copy: added (${newReviews.length})`);
  for (const r of newReviews) {
    const approved = r.approved !== false;
    say(`- one of ${when(r).toISOString().slice(0, 10)}, ${Math.min(5, Math.max(1, Number(r.rating) || 5))} stars${approved ? "" : ", waiting for approval"}`);
    if (!apply) continue;
    await tx.insert(schema.reviews).values({
      dealerId: D,
      legacyId: idOf(r),
      name: tidy(r.name) || "Customer",
      location: tidy(r.location) || null,
      rating: Math.min(5, Math.max(1, Number(r.rating) || 5)),
      message: tidy(r.message),
      isApproved: approved,
      reviewedAt: approved ? when(r) : null,
      createdAt: when(r),
    });
    count("reviews added");
  }

  // 6. Newsletter sign-ups on the old site since the last copy; an email already here is left as it is.
  const here = await tx.select({ id: schema.subscribers.legacyId, email: schema.subscribers.email }).from(schema.subscribers).where(eq(schema.subscribers.dealerId, D));
  const knownSubs = new Set(here.map((r) => r.id));
  const knownEmails = new Set(here.map((r) => r.email.toLowerCase()));
  const newSubs = subs.filter((s) => after(s) && !knownSubs.has(idOf(s)));
  say();
  say(`## Newsletter sign-ups on the old site since the last copy (${newSubs.length})`);
  for (const s of newSubs) {
    const email = tidy(s.email).toLowerCase();
    if (!email.includes("@")) {
      say(`- one of ${when(s).toISOString().slice(0, 10)}: not an email address; not added`);
      continue;
    }
    if (knownEmails.has(email)) {
      say(`- one of ${when(s).toISOString().slice(0, 10)}: already signed up here; left as it is`);
      continue;
    }
    say(`- one of ${when(s).toISOString().slice(0, 10)}${s.active === false ? " (unsubscribed on the old site: added as unsubscribed)" : ""}`);
    knownEmails.add(email);
    if (!apply) continue;
    await tx.insert(schema.subscribers).values({
      dealerId: D,
      legacyId: idOf(s),
      email,
      name: tidy(s.name) || null,
      topics: Array.isArray(s.topics) && s.topics.length ? s.topics : ["cars", "blog", "offers"],
      isActive: s.active !== false,
      source: "legacy",
      createdAt: when(s),
    });
    count("subscribers added");
  }

  // 7. What is only listed: posts, comments and What's new posts are few and are better added by hand.
  const byHand = [
    ["blog posts", posts.filter(after)],
    ["blog comments", comments.filter(after)],
    ["What's new posts", notifs.filter(after)],
  ] as const;
  say();
  say(`## On the old site since the last copy, to add by hand in the new admin`);
  for (const [what, list] of byHand) say(`- ${what}: ${list.length}${list.length ? ` (${list.map((d) => tidy(d.title) || idOf(d)).join("; ")})` : ""}`);

  if (!apply) throw new PlanOnly();
  await tx.insert(schema.auditLog).values({ dealerId: D, entity: "legacy_import", entityId: new Date().toISOString(), action: "final_copy", diff: { counts, since: last.toISOString() } });
}

try {
  await db.transaction(async (tx) => run(tx), apply ? undefined : { accessMode: "read only" });
  console.log(lines.join("\n"));
  console.log(`\nWritten: ${JSON.stringify(counts)}`);
} catch (e) {
  if (!(e instanceof PlanOnly)) {
    console.log(lines.join("\n"));
    console.error(`\n${apply ? "The final copy failed: nothing was written." : "The plan failed."} ${(e as Error).message}`);
    process.exitCode = 1;
  } else {
    console.log(lines.join("\n"));
    console.log(`\nThe plan only: nothing was written. Run again with --apply on the owner's go.`);
  }
} finally {
  mkdirSync(".data", { recursive: true });
  writeFileSync(".data/final-copy-plan.md", lines.join("\n") + "\n", "utf8");
  await client.end();
}
