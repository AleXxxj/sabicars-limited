/**
 * "A file of the page failed to arrive": is the site missing a file, or did one visitor's line drop it?
 *
 * The browser reports a file of the site's own code that did not come (lib/chunk-cure.ts, ErrorReport.tsx). It cannot
 * say why. Seventeen such alarms on 24 and 25 December 2026 were one robot copying the site's pages and refusing the
 * stylesheet, and each rang the managers for a site that was working. So the site asks itself for the same file before
 * it rings anyone (app/api/ops/client-error): a file that comes is somebody's line, or a robot, and is kept on record
 * without an alarm; one that does not come is a fault, and the managers hear of it at once, as before.
 *
 * The address is a stranger's word, so it is never asked for as given: only a file under /_next/static/ on one of the
 * site's own addresses, with nothing after it but the deployment it belongs to.
 */

/** The reports that name a file that did not arrive. "React never took the page" names none, and still rings. */
const LOST = /failed to arrive while it first loaded|ChunkLoadError|Failed to load chunk|Loading (?:CSS )?chunk/i;
const STATIC = "/_next/static/";
/** How long the site may take to hand over one of its own files before it counts as missing. */
const WAIT_MS = 6_000;
/** One answer per file for a minute, so a burst of reports asks for the file once. */
const REMEMBER_MS = 60_000;

/** The file a report names, as an address on `own`, one of the site's own origins; null when it names none of ours. */
export function lostFileIn(message: string, own: readonly string[]): string | null {
  if (!own.length || !LOST.test(message)) return null;
  // An address, or a path alone: Turbopack says "Failed to load chunk /_next/static/chunks/x.js from module 123".
  const named = message.match(/(?:https?:\/\/[^\s"'<>]+)?\/_next\/static\/[^\s"'<>]+/i)?.[0];
  if (!named) return null;
  let url: URL;
  try {
    url = new URL(named, own[0]);
  } catch {
    return null;
  }
  // new URL has already worked out any "../", so a path that climbs out of the folder no longer starts with it.
  if (!own.includes(url.origin) || !url.pathname.startsWith(STATIC) || url.username || url.password) return null;
  const dpl = url.searchParams.get("dpl");
  return `${url.origin}${url.pathname}${dpl && /^[\w-]{1,80}$/.test(dpl) ? `?dpl=${dpl}` : ""}`;
}

const answers = new Map<string, { at: number; arrives: Promise<boolean> }>();

/** Whether the site hands over the file, whole. False when it does not answer in time, or answers with an error or nothing. */
export function fileArrives(address: string, now = Date.now()): Promise<boolean> {
  const known = answers.get(address);
  if (known && now - known.at < REMEMBER_MS) return known.arrives;
  if (answers.size > 200) answers.clear();
  const arrives = fetch(address, { cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(WAIT_MS) }).then(
    async (r) => r.ok && (await r.arrayBuffer()).byteLength > 0,
  ).catch(() => false);
  answers.set(address, { at: now, arrives });
  return arrives;
}
