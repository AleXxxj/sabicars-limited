/**
 * Facts about the business, in one place.
 *
 * Everything here is published on every page, so every line has to be true.
 * Where the legacy site contradicted itself, the choice and the reason are
 * noted — see docs/ARCHITECTURE.md §8 for what still needs the owner's word.
 *
 * Pages, metadata and messages read the dealer's name, registration, address
 * and phone from here rather than typing them out, so they change in one
 * place — and so a second dealer is a second set of facts, not a search
 * through the code (docs/ARCHITECTURE.md §2.3).
 */
import type { Metadata } from "next";

const DOMAIN = "sabicars.com";
/**
 * The building is Amazing Grace Shopping Complex, but the owner's word
 * (7 November 2026) is to print only "Amazing Grace": "Shopping Complex" or
 * "Plaza" makes the dealer's office read like a shop. The map search below
 * keeps the full name, which nobody reads, so Google finds the right place.
 */
const PREMISES = "Amazing Grace";
const AREA = "Igando";
/** The usernames as the owner gave them on 8 November 2026 (Instagram was renamed from sabicarsltd). */
const INSTAGRAM = "toyotabusesnigeria";
const TIKTOK = "sabi.cars";
const MAP_QUERY = "Sabicars+Autos+Amazing+Grace+Shopping+Complex+Alhaji+Ede+Bus+Stop+Km+13+Igando+Lagos+100267";

export const site = {
  /** What buyers call the business: headings, the site name search engines show, link previews. */
  name: "Sabicars",
  /** The name on the CAC register, letter for letter. Payment companies and Meta compare it: use it beside the RC number and in legal text. */
  legalName: "SABICARS.COM LIMITED",
  rcNumber: "1560100",
  tagline: "Luxury Auto · Lagos",
  /** The dealer's own domain, and the stable identifiers in calendar invites. */
  domain: DOMAIN,

  /**
   * The legacy pages disagreed (the contact page said Km 16, the newsletter
   * template Km 13, the About page "Amazing Grace Plaza"). The owner confirmed
   * Km 13 on 7 November 2026.
   *
   * Two copies live in the database and do not follow this file: the
   * "Sabicars showroom" row in `locations` (car pages' "See it in person",
   * viewing reminders) and the showroom answer on /ask. Change them too.
   */
  address: {
    line1: `${PREMISES}, Km 13`,
    line2: `Alhaji Ede Bus Stop, Lasu Road, ${AREA}`,
    city: "Lagos",
    /** The state, for search engines' address format and the locations table. */
    region: "Lagos",
    /** The building and the district on their own, for a short mention ("… at Amazing Grace, Igando"). */
    premises: PREMISES,
    area: AREA,
    postcode: "100267",
    country: "NG",
  },

  /** The Google Maps listing the legacy contact page links to ("Sabicars Autos"). */
  mapsUrl: `https://www.google.com/maps/search/?api=1&query=${MAP_QUERY}`,
  /** The same listing as an embeddable map — satellite view, as on the legacy contact page. */
  mapEmbedUrl: `https://maps.google.com/maps?q=${MAP_QUERY}&t=k&z=16&ie=UTF8&iwloc=&output=embed`,

  /**
   * Published on the legacy contact page. `weekdays` (0 = Sunday) and the
   * opening and closing hour, Lagos time, are the same hours as a clock the
   * lead engine runs on (showroom-hours.ts).
   */
  hours: [
    { days: "Monday – Friday", time: "8:00am – 7:00pm", schema: "Mo-Fr 08:00-19:00", weekdays: [1, 2, 3, 4, 5], opens: 8, closes: 19 },
    { days: "Saturday – Sunday", time: "9:00am – 6:00pm", schema: "Sa-Su 09:00-18:00", weekdays: [6, 0], opens: 9, closes: 18 },
  ],

  /** Anyone can check the registration themselves — an institution invites it. */
  cacSearchUrl: "https://search.cac.gov.ng",

  phones: [
    { display: "0810 188 5558", e164: "+2348101885558" },
    { display: "0912 159 6011", e164: "+2349121596011" },
  ],

  /** One deliberate WhatsApp entry point for the whole platform. */
  whatsapp: { e164: "+2348055065825", display: "0805 506 5825" },

  /**
   * The address customers write to, and where replies to our emails go. A Gmail
   * the team reads, for now (Alex, 2026-12-23): nobody could confirm that
   * info@sabicars.com is opened. Put `info@${DOMAIN}` back once it is.
   * Sending is separate: that address is RESEND_FROM_EMAIL.
   */
  email: "sabicarslimited@gmail.com",

  social: {
    instagram: `https://instagram.com/${INSTAGRAM}`,
    instagramHandle: INSTAGRAM,
    tiktok: `https://www.tiktok.com/@${TIKTOK}`,
    tiktokHandle: TIKTOK,
  },
} as const;

/** The number to call when something goes wrong online: the first published line. */
export const helpPhone = site.phones[0].display;

/**
 * Said straight after the company's registered name, wherever a buyer is about to pay (Alex, 25 December 2026): the
 * commonest fraud in Lagos is a stranger with a dealer's photos and their own account number. It speaks of transfers
 * only, because a deposit paid on the site goes through Paystack, whose own name shows on that account.
 */
export const PAY_SAFELY = "If you pay by transfer, the account must have this same name. Never pay into a person’s own account, even if they say they work for us.";

/**
 * The site's own address: canonical links, link previews, the sitemap, emails.
 *
 * NEXT_PUBLIC_SITE_URL wins when it is set. Otherwise, on Vercel, it is the
 * project's production address, which Vercel supplies: sabicars.vercel.app
 * until sabicars.com is added as the project's domain, sabicars.com after. A
 * page must name an address that serves it — WhatsApp follows the canonical
 * link to build a preview, and before the switch sabicars.com/vehicles/… is a
 * 404 on the old site, so the preview came out empty. Elsewhere, sabicars.com.
 */
export function siteUrl(): string {
  const production = process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return (process.env.NEXT_PUBLIC_SITE_URL ?? (production ? `https://${production}` : `https://${site.domain}`)).replace(/\/+$/, "");
}

/**
 * For a page search engines may list: they may show its photo large beside the result. Google shows a small one, or
 * none, unless a page says so.
 *
 * The layout gives this to every page. A page whose `robots` depends on its car has to name it for the open case:
 * whatever a page returns as `robots`, undefined too, replaces the layout's.
 */
export const OPEN_TO_SEARCH: Metadata["robots"] = { "max-image-preview": "large" };

type OpenGraph = NonNullable<Metadata["openGraph"]>;

/** The preview image for a page that has no photo of its own (app/opengraph-image.png). */
const SHARE_IMAGE = { url: "/opengraph-image.png", width: 1200, height: 630, type: "image/png", alt: site.name };

/**
 * A page's address for search engines and for link previews, which must agree.
 *
 * WhatsApp draws a preview only when og:title, og:description and og:url are
 * all in the head, and Next does not derive og:url from the canonical. A
 * page's `openGraph` also replaces the layout's whole instead of merging with
 * it, so the shared fields and the default image are restated here. Without
 * this, an answer page went out with no image at all and an article without
 * the site's name.
 */
export function pageAddress(path: string, openGraph: OpenGraph = {}): Pick<Metadata, "alternates" | "openGraph"> {
  return {
    alternates: { canonical: path },
    openGraph: {
      siteName: site.name,
      locale: "en_NG",
      type: "website",
      ...openGraph,
      images: openGraph.images ?? SHARE_IMAGE,
      url: path,
    },
  };
}

export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${site.whatsapp.e164.replace("+", "")}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
