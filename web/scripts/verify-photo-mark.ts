/**
 * The SabiCars logo on car photos (lib/media.ts). Two things can break without anything looking wrong in the code:
 * a frame can cut the logo in half, and a changed address can throw away the copies already made, or ask Cloudinary for
 * a logo it does not have, which breaks the photo itself.
 *
 * So this reads the address the site really sends, and works out where the logo lands in each frame.
 */
import { cloudinaryLoader, heroPhotoSources, masterSource, plainCloudinaryLoader, PHOTO_CLOUD, sharePhotoSource, shareImageUrl } from "../src/lib/media";

let failed = 0;
let checks = 0;
function check(what: string, ok: boolean, detail = "") {
  checks++;
  if (ok) return;
  failed++;
  console.error(`✗ ${what}${detail ? `: ${detail}` : ""}`);
}

const OWN = `https://res.cloudinary.com/${PHOTO_CLOUD}/image/upload/v1789993752/sabicars/one.jpg`;
const OTHER = "https://res.cloudinary.com/somebody-else/image/upload/v1/two.jpg";
const LOGO = "l_brand:photo-mark-1";
/** The logo's picture: 900 by 238. */
const LOGO_SHAPE = 238 / 900;

// Which photos carry it.
const marked = masterSource(OWN);
check("a car photo carries the logo", marked.includes(LOGO));
check("it still ends with the same stored photo", marked.endsWith("/v1789993752/sabicars/one.jpg"));
check("the photo is made smaller before the logo goes on, so the logo is sharp", marked.indexOf("w_1600") < marked.indexOf(LOGO));
check("it is saved as a JPEG once the logo is on", marked.indexOf("f_jpg") > marked.indexOf("if_end"));
check("the other delivery marks it too", cloudinaryLoader({ src: OWN, width: 640 }).includes(LOGO));
check("a link preview carries it", shareImageUrl(OWN).includes(LOGO));

// Which do not. Plain addresses are the ones used since October 2026: changed, every photo is made again.
check("plain: the address is the old one", masterSource(OWN, { marked: false }) === OWN.replace("/upload/", "/upload/e_improve,c_limit,w_1600,h_1600,q_auto:good,f_jpg/"));
check("plain loader: the address is the old one", plainCloudinaryLoader({ src: OWN, width: 640 }) === OWN.replace("/upload/", "/upload/e_improve,f_auto,q_auto,c_limit,w_640/"));
check("plain link preview: the address is the old one", shareImageUrl(OWN, { marked: false }) === OWN.replace("/upload/", "/upload/e_improve,c_fill,g_auto,w_1200,h_630,f_jpg,q_auto/"));
check("a partner's copy has no logo: the browser adds the strip", !sharePhotoSource(OWN).includes(LOGO));
check("the home hero has no logo", !JSON.stringify(heroPhotoSources(OWN)).includes(LOGO));
for (const [name, url] of [
  ["master", masterSource(OTHER)],
  ["loader", cloudinaryLoader({ src: OTHER, width: 640 })],
  ["preview", shareImageUrl(OTHER)],
] as const)
  check(`${name}: a photo from another account is never given a logo that account does not have`, !url.includes(LOGO));
check("a picture that is not on Cloudinary is left alone", masterSource("/vehicle-placeholder.svg") === "/vehicle-placeholder.svg");

// Where it lands. The two places are read out of the address: one for a very wide photo, one for every other.
const m = marked.match(/if_ar_gt_([\d.]+)\/(.*?)\/if_else\/(.*?)\/if_end/);
if (!m) {
  console.error("✗ the address does not say where the logo goes");
  process.exit(1);
}
const limit = Number(m[1]);
function placeIn(part: string) {
  const size = Number(part.match(/w_([\d.]+)\/fl_layer_apply/)?.[1]);
  const x = Number(part.match(/x_w_mul_([\d.]+)/)?.[1]);
  const [, of, y] = part.match(/y_([wh])_mul_([\d.]+)/) ?? [];
  check(`the place is written in full (${part})`, [size, x, Number(y)].every((n) => Number.isFinite(n) && n > 0) && part.includes("g_center"));
  return { size, x, y: Number(y), of };
}
const veryWide = placeIn(m[2]);
const others = placeIn(m[3]);

/** Every frame the site puts a car photo in, as width over height. Null is full screen, where the whole photo shows. */
const FRAMES: [string, number | null][] = [
  ["card, 4:3", 4 / 3],
  ["car page on a laptop, 16:11", 16 / 11],
  ["car page on a tall phone, square", 1],
  ["full screen", null],
];
/** From a phone held upright (9:16) to one held sideways (16:9): every shape in stock on 25 December 2026. */
const SHAPES = [9 / 16, 0.6, 2 / 3, 3 / 4, 0.8, 1, 1.2, 4 / 3, 1.44, 1.5, 16 / 9];

for (const photo of SHAPES) {
  const p = photo > limit ? veryWide : others;
  // In widths of the photo, from its centre.
  const high = 1 / photo;
  const logoHigh = p.size * LOGO_SHAPE;
  const right = p.x + p.size / 2;
  const bottom = p.y * (p.of === "h" ? high : 1) + logoHigh / 2;
  for (const [name, frame] of FRAMES) {
    // object-cover: a frame narrower than the photo cuts its sides, a flatter one its top and foot.
    const seenWide = frame && photo > frame ? frame / photo : 1;
    const seenHigh = frame && photo < frame ? photo / frame * high : high;
    const at = `a ${photo.toFixed(2)} photo in a ${name}`;
    check(`${at}: the logo is whole`, right <= seenWide / 2 + 0.001 && bottom <= seenHigh / 2 + 0.001, `right ${right.toFixed(3)} of ${(seenWide / 2).toFixed(3)}, foot ${bottom.toFixed(3)} of ${(seenHigh / 2).toFixed(3)}`);
    // The car is in the middle of the photo, and the logo must not sit on its face.
    check(`${at}: it stays in the lower right`, p.x - p.size / 2 > 0 && bottom - logoHigh > 0.05 * seenHigh);
    // Read from a card on a small phone (about 165 px wide): at least 30 px of logo.
    check(`${at}: it is big enough to see`, p.size / seenWide >= 0.17);
  }
}

if (failed) {
  console.error(`\n${failed} of ${checks} photo logo checks failed`);
  process.exit(1);
}
console.log(`✓ photo logo: ${checks} checks`);
