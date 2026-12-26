import { expect, test, type APIRequestContext } from "@playwright/test";
import { site } from "../../src/lib/site";

/**
 * The address Vercel gave the site, where it was tested until sabicars.com took over on 29 November 2026. Browsers and
 * old messages still remember it, so each page there sends the visitor to the same page of sabicars.com
 * (next.config.ts). Only where an address points is read; nothing is followed. No browser is needed, so these run
 * once, on the desktop project.
 */
const OLD = "sabicars.vercel.app";

const isLive = (baseURL: string | undefined) => new URL(baseURL ?? "http://localhost").hostname === site.domain;

/** On the live site the address itself is asked. A local build is asked under that name, as Vercel passes it on. */
const ask = (request: APIRequestContext, baseURL: string | undefined, host: string, path: string) =>
  isLive(baseURL) ? request.get(`https://${host}${path}`, { maxRedirects: 0 }) : request.get(path, { maxRedirects: 0, headers: { host } });

test.describe("The old address", () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(isMobile, "address checks run once, on the desktop project");
  });

  test("sends each page to the same page of sabicars.com", async ({ request, baseURL }) => {
    for (const path of ["/", "/hummer-bus", "/vehicles?make=toyota&page=2", "/r/ZZ0000/2013-toyota-hiace-hummer-1", "/admin/login?next=%2Fadmin%2Fleads", "/robots.txt"]) {
      const res = await ask(request, baseURL, OLD, path);
      expect(res.status(), `${path} is not forwarded for good`).toBe(308);
      expect(res.headers().location, `${path} is forwarded to the wrong place`).toBe(`https://${site.domain}${path}`);
    }
  });

  test("still answers what a machine calls", async ({ request, baseURL }) => {
    for (const path of ["/api/health", "/staff-sw.js", "/OneSignalSDKWorker.js"]) {
      const res = await ask(request, baseURL, OLD, path);
      expect(res.status(), `${path} no longer answers on the old address`).toBe(200);
    }
  });

  test("is the only address forwarded", async ({ request, baseURL }) => {
    // On the live site a deployment's own address is behind Vercel's log-in, so only a local build can be asked.
    const others = isLive(baseURL) ? [site.domain] : [site.domain, "sabicars-abc123.vercel.app"];
    for (const host of others) {
      const res = await ask(request, baseURL, host, "/contact");
      expect(res.status(), `${host} is forwarded too`).toBe(200);
    }
  });
});
