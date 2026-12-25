import { siteUrl } from "@/lib/site";

/**
 * IndexNow: the way to tell Bing, Yandex, Naver, Seznam and Yep that a page has changed the moment it does, instead of
 * waiting for them to come round. Google does not take part; it reads the sitemap.
 * https://www.indexnow.org/documentation
 *
 * The key is not a secret. The site serves it at /<key>.txt, and that is how they know the message is from whoever runs
 * the site. scripts/verify-search-copy.ts checks that the two agree.
 */
export const INDEXNOW_KEY = "8690e08ffba125e3688d7f5479b24b2a";

/** The message itself. Only paths on this site: it can never name anybody else's address. */
export function indexNowMessage(paths: string[], base = siteUrl()) {
  return {
    host: new URL(base).host,
    key: INDEXNOW_KEY,
    keyLocation: `${base}/${INDEXNOW_KEY}.txt`,
    urlList: [...new Set(paths)].filter((p) => /^\/(?!\/)/.test(p)).map((p) => `${base}${p}`),
  };
}

/**
 * Says that these pages have changed. Only the live site speaks: a preview or a laptop has no page to show. Never
 * throws, and gives up after five seconds: a search engine that is down is no reason for a member of staff to wait.
 */
export async function tellSearchEngines(paths: string[]): Promise<void> {
  if (process.env.VERCEL_ENV !== "production") return;
  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(indexNowMessage(paths)),
      signal: AbortSignal.timeout(5_000),
    });
    if (!res.ok) console.warn("[indexnow] not taken", res.status);
  } catch (e) {
    console.warn("[indexnow] no answer", e instanceof Error ? e.name : e);
  }
}
