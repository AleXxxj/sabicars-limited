import type { NextConfig } from "next";
import { legacyRedirects } from "./src/lib/legacy/urls";
import { PHOTO_CLOUD } from "./src/lib/media";
import { site } from "./src/lib/site";

const nextConfig: NextConfig = {
  images: {
    // Every vehicle photo lives on Cloudinary. next/image asks for one size
    // per screen, which on Nigerian mobile networks is the difference between
    // a page that loads and one that is abandoned. Only Sabicars' own
    // Cloudinary account: with the hostname alone, anyone could have Vercel
    // resize any Cloudinary customer's pictures, each one billed to us.
    //
    // The two Wikimedia hosts are for the free VIN check (/check): a photo of
    // the car's model from Wikimedia Commons, shown with its credit
    // (lib/vin/photo.ts). Commons' own files only, and only the folders its
    // thumbnails are served from. Resized here, so a visitor's phone gets a
    // small picture and never contacts Wikimedia itself.
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com", pathname: `/${PHOTO_CLOUD}/image/upload/**` },
      { protocol: "https", hostname: "thumb.wikimedia.org", pathname: "/wikipedia/commons/thumb/**" },
      { protocol: "https", hostname: "upload.wikimedia.org", pathname: "/wikipedia/commons/**" },
    ],
    // A short list of sizes, on purpose. Every distinct size of every photo is
    // one resize billed (by Cloudinary today, by Vercel once
    // NEXT_PUBLIC_IMAGE_DELIVERY=vercel — see lib/media.ts), so the default
    // sixteen widths would multiply the cost of 10,000 photos for no visible
    // gain. These cover a phone (640/828), a laptop (1080) and a full-screen
    // gallery (1600, the largest any photo is kept at); thumbnails use the
    // small sizes.
    deviceSizes: [640, 828, 1080, 1600],
    imageSizes: [96, 256, 384],
    // One modern format: WebP is read by every browser Sabicars' buyers use,
    // and AVIF costs a second resize per size and is slow to encode.
    formats: ["image/webp"],
    qualities: [75],
    // Photo addresses carry Cloudinary's version number, so a stored photo
    // never changes under the same address: keep each resize for 31 days.
    minimumCacheTTL: 2_678_400,
  },
  // First, the address Vercel gave the site, where it was tested until
  // sabicars.com took over on 29 November 2026. Browsers and old messages
  // still remember it, and its links kept a visitor there, so each page sends
  // them to the same page of sabicars.com. What a machine calls still answers
  // there: /api, because a payment service does not follow a redirect, and
  // the two workers behind phone alerts, because a browser refuses a
  // redirected one. Only that exact address: a deployment's own
  // (sabicars-abc123.vercel.app) is how a release is looked at by itself.
  //
  // Then every address of the old site that search engines and shared links
  // know, sent permanently to its new page (car and article ids are resolved
  // by route handlers: app/car-detail.html, app/blog-post.html).
  async redirects() {
    return [
      {
        source: "/:path((?!api/|staff-sw\\.js$|OneSignalSDKWorker\\.js$).*)",
        has: [{ type: "host", value: "sabicars\\.vercel\\.app" }],
        destination: `https://${site.domain}/:path`,
        permanent: true,
      },
      ...legacyRedirects(),
    ];
  },
  // Whatever still answers on an address of Vercel's (a deployment's own
  // pages, and the few paths above) must never compete with sabicars.com on
  // Google.
  async headers() {
    return [{ source: "/:path*", has: [{ type: "host", value: "(?<sub>.+)\\.vercel\\.app" }], headers: [{ key: "X-Robots-Tag", value: "noindex" }] }];
  },
};

export default nextConfig;
