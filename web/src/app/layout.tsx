import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { APP_INTRO_SCRIPT } from "@/lib/app-intro";
import { MARK_SVG, WORDMARK_SVG } from "@/lib/brand-marks";
import { CHUNK_CURE_SCRIPT } from "@/lib/chunk-cure";
import { archivo } from "@/lib/fonts";
import { PARTNER_FLAG_SCRIPT } from "@/lib/partner-flag";
import { OPEN_TO_SEARCH, site, siteUrl } from "@/lib/site";
import "./globals.css";

/**
 * `metadataBase` makes every canonical and Open Graph URL absolute. A relative
 * canonical is ambiguous to a search engine, and a relative OG image does not
 * render at all in a WhatsApp link preview — which is where most Sabicars
 * vehicles will be shared.
 */
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Sabicars: Hummer buses, SUVs and cars for sale in Lagos",
    template: "%s · Sabicars",
  },
  description:
    `Toyota Hiace Hummer buses, SUVs, cars and trucks for sale in Lagos, with real photos and prices. Pay in full or from 40% down. ${site.legalName}, RC ${site.rcNumber}.`,
  applicationName: site.name,
  robots: OPEN_TO_SEARCH,
  openGraph: { siteName: site.name, type: "website", locale: "en_NG" },
  /** Proves to Meta that the company owns this domain (business verification, WhatsApp). Public by design; keep it, Meta checks again. */
  verification: { other: { "facebook-domain-verification": "1z5bviaxefd8twpos8r1k6z489tzfe" } },
};

export const viewport: Viewport = {
  themeColor: "#090E0A",
  colorScheme: "dark",
  // Safari on iOS 26 floats its toolbar over the page as glass. With this set, the page reaches the screen's
  // edge and env(safe-area-inset-bottom) reports the toolbar's height, so the tab bar can pad for it and
  // fill the glass with Night rather than with whatever the page has scrolled under it.
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // One art-directed look, not a light/dark switch. A marque's showroom does
    // not change colour with the visitor's phone settings; the light variant
    // read as a plain document and made car-park photography look cheap
    // (design pass, 2026-09-26). The light tokens remain for the /style page.
    // suppressHydrationWarning: a car page's inline script marks this element (data-car-row) before React
    // hydrates, the way theme scripts do, so the phone bar is right from the first paint; React must not
    // report that mark as a mismatch. It reaches this element only, not its children. The script below
    // does the same with data-partner, so the header shows Account or Log in from the first paint.
    <html lang="en-NG" data-theme="dark" className={archivo.variable} suppressHydrationWarning>
      <head>
        {/* A file of the page's own that fails while it first loads reloads the page once (lib/chunk-cure.ts). A plain
            inline script, not next/script: beforeInteractive scripts wait for Next's own code, the thing that failed.
            In <head>, not first in <body>: there Chrome ran it too late to see a file that failed at once (tested on
            the local build, 14 November 2026; in <head> it saw every case). */}
        <script id="chunk-cure" dangerouslySetInnerHTML={{ __html: CHUNK_CURE_SCRIPT }} />
      </head>
      <body>
        <Script id="partner-flag" strategy="beforeInteractive">
          {PARTNER_FLAG_SCRIPT}
        </Script>
        <Script id="app-intro" strategy="beforeInteractive">
          {APP_INTRO_SCRIPT}
        </Script>
        {/* The app opening (lib/app-intro.ts): display none unless <html data-intro>, which the script above sets
            before the first paint when the site was opened from the Play Store shell or an installed PWA. */}
        <div id="app-intro" aria-hidden="true">
          <div className="intro-glow" />
          <div className="intro-mark" dangerouslySetInnerHTML={{ __html: MARK_SVG }} />
          <div className="intro-word" dangerouslySetInnerHTML={{ __html: WORDMARK_SVG }} />
          <div className="intro-line" />
        </div>
        {children}
      </body>
    </html>
  );
}
