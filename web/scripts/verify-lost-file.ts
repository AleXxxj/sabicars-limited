/**
 * The check behind "a file of the page did not arrive" (lib/lost-file.ts): `npm run test:lost-file`.
 *
 * Which reports name one of the site's own files, that a stranger cannot send the site anywhere else, and that a file
 * which comes is told apart from one that does not.
 */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { fileArrives, lostFileIn } from "../src/lib/lost-file";

const SITE = "https://sabicars.com";
const own = [SITE, "https://sabicars-abc123.vercel.app"];
const said = (what: string) => `A file of the page failed to arrive while it first loaded, again within a minute of reloading itself: ${what}`;
let n = 0;
function check(name: string, got: unknown, want: unknown) {
  assert.deepEqual(got, want, name);
  n++;
}

// The robot's report of 24 December 2026, and the two ways a real browser names a file.
check("a stylesheet, with its deployment", lostFileIn(said(`${SITE}/_next/static/immutable/chunks/0m1.css?dpl=dpl_9xYz`), own), `${SITE}/_next/static/immutable/chunks/0m1.css?dpl=dpl_9xYz`);
check("a script on the deployment's own address", lostFileIn(said("https://sabicars-abc123.vercel.app/_next/static/chunks/a.js"), own), "https://sabicars-abc123.vercel.app/_next/static/chunks/a.js");
check("a path alone, in Turbopack's words", lostFileIn("ChunkLoadError Failed to load chunk /_next/static/chunks/0tj.js from module 40248", own), `${SITE}/_next/static/chunks/0tj.js`);
check("anything after the file is dropped but the deployment", lostFileIn(said(`${SITE}/_next/static/a.css?x=1&dpl=dpl_1#top`), own), `${SITE}/_next/static/a.css?dpl=dpl_1`);

// Reports that name no file of ours: they ring the managers, as before.
check("a start that never came", lostFileIn(said("React never took the page"), own), null);
check("an ordinary error that mentions a file", lostFileIn(`TypeError: x is undefined at ${SITE}/_next/static/chunks/a.js`, own), null);
check("no address of its own to check against", lostFileIn(said(`${SITE}/_next/static/a.css`), []), null);

// A stranger's report cannot send the site anywhere else.
for (const elsewhere of [
  "https://evil.example/_next/static/a.css",
  "http://sabicars.com/_next/static/a.css",
  "https://sabicars.com.evil.example/_next/static/a.css",
  "https://sabicars.com@evil.example/_next/static/a.css",
  "https://user:pw@sabicars.com/_next/static/a.css",
  `${SITE}/_next/static/../../api/cron/backup`,
  `${SITE}/_next/static/%2e%2e/%2e%2e/api/cron/backup`,
  "http://169.254.169.254/_next/static/latest",
  `${SITE}/api/health`,
])
  check(elsewhere, lostFileIn(said(elsewhere), own), null);

async function main() {
  let asked = 0;
  const server = createServer((req, res) => {
    asked++;
    if (req.url === "/_next/static/here.css") return void res.writeHead(200, { "content-type": "text/css" }).end("body{}");
    if (req.url === "/_next/static/empty.css") return void res.writeHead(200).end();
    if (req.url === "/_next/static/moved.css") return void res.writeHead(302, { location: "/_next/static/here.css" }).end();
    if (req.url === "/_next/static/broken.css") return void res.writeHead(200, { "content-length": "900" }).write("body{", () => res.destroy());
    res.writeHead(404).end("not found");
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/_next/static`;
  check("a file that is there", await fileArrives(`${base}/here.css`), true);
  check("one that is not", await fileArrives(`${base}/gone.css`), false);
  check("one that comes empty", await fileArrives(`${base}/empty.css`), false);
  check("one that sends the site elsewhere", await fileArrives(`${base}/moved.css`), false);
  check("one that stops half way", await fileArrives(`${base}/broken.css`), false);
  const before = asked;
  await Promise.all([1, 2, 3].map(() => fileArrives(`${base}/here.css`)));
  check("a burst of reports asks once", asked, before);
  await fileArrives(`${base}/here.css`, Date.now() + 61_000);
  check("and again a minute later", asked, before + 1);
  server.close();
  server.closeAllConnections();
  check("a site that does not answer", await fileArrives(`${base}/here.css`, Date.now() + 200_000), false);
  console.log(`✓ lost files: ${n} checks`);
}
void main();
