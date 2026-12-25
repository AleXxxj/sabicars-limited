import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";
import { after } from "next/server";
import { TAGS } from "@/lib/cache-tags";
import { vehicleBySlug } from "@/lib/repositories/vehicles";
import { tellSearchEngines } from "@/lib/seo/indexnow";
import { modelFamily, termFor, termHref } from "@/lib/seo/search-terms";

/**
 * Every public page that shows a vehicle, so a change to one appears everywhere it is shown.
 * `stock: false` for a change that cannot alter which makes and models are on sale (a photo, an
 * inspection), so the footer every page carries is left alone.
 */
export function refreshPublicPages(slug: string, { stock = true }: { stock?: boolean } = {}) {
  // The inventory, its filters, recently sold and the trade-in list are read from the data cache
  // (lib/repositories/vehicles.ts): expire them now, so the pages below rebuild from fresh stock.
  revalidateTag(TAGS.inventory, { expire: 0 });
  if (stock) revalidateTag(TAGS.terms, { expire: 0 });
  revalidatePath("/");
  revalidatePath(`/vehicles/${slug}`);
  revalidatePath("/vehicles");
  revalidatePath("/about"); // live stock count
  revalidatePath("/fleet"); // cover photo comes from the bus stock
  revalidatePath("/partners"); // commission examples use real prices
  revalidatePath("/drive-plan"); // the finder and the worked example use live stock
  revalidatePath("/hummer-bus");
  revalidatePath("/buy/[term]", "page"); // every make and model landing page
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin/vehicles");
  if (process.env.VERCEL_ENV === "production") after(() => tellAboutCar(slug, stock));
}

/**
 * Bing and the others that listen hear about the car's page at once, and about the pages that list it when its price or
 * its status changed. Only a car with a public page is ever named: the address of a draft is not for anyone yet.
 */
async function tellAboutCar(slug: string, stock: boolean) {
  try {
    const car = (await vehicleBySlug(slug))?.vehicle;
    if (!car) return;
    const lists = stock ? ["/vehicles", termHref(termFor(car.make, null).slug), termHref(termFor(car.make, modelFamily(car.make, car.model)).slug)] : [];
    await tellSearchEngines([`/vehicles/${slug}`, ...lists]);
  } catch (e) {
    console.warn("[indexnow] could not read the car", e instanceof Error ? e.name : e);
  }
}
