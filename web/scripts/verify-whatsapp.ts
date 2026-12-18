/**
 * The WhatsApp line's rules, proven without Meta or a database:
 * a forged call is refused, receipts are not messages, a voice note is named,
 * links and bold become WhatsApp's own, a car the model invented is never
 * sent, and a handover never reaches the person's phone.
 *
 *   npx tsx scripts/verify-whatsapp.ts
 */
import { createHmac } from "node:crypto";
import { displayNumber, inboundMessages, signatureValid, toWhatsAppMarks } from "../src/lib/whatsapp";
import { forWhatsApp, takeHandover } from "../src/lib/assistant/whatsapp-text";
import type { VehicleWithCover } from "../src/lib/repositories/vehicles";

let passed = 0;
let failed = 0;
function check(label: string, ok: boolean, detail?: unknown) {
  if (ok) {
    passed++;
    console.log(`  \x1b[32m✓\x1b[0m ${label}`);
  } else {
    failed++;
    console.log(`  \x1b[31m✗ ${label}\x1b[0m`);
    if (detail !== undefined) console.log(`      ${JSON.stringify(detail)}`);
  }
}

console.log("Signature");
const secret = "test-secret";
const body = JSON.stringify({ object: "whatsapp_business_account", entry: [] });
const good = `sha256=${createHmac("sha256", secret).update(body).digest("hex")}`;
check("Meta's signature is accepted", signatureValid(body, good, secret));
check("a changed body is refused", !signatureValid(body.replace("[]", "[1]"), good, secret));
check("a missing header is refused", !signatureValid(body, null, secret));
check("no secret set refuses everything", !signatureValid(body, good, undefined));
check("a short signature is refused, not thrown", !signatureValid(body, "sha256=abcd", secret));

console.log("Messages");
const call = (messages: unknown[], phoneId = "111", extra: Record<string, unknown> = {}) => ({
  object: "whatsapp_business_account",
  entry: [{ changes: [{ field: "messages", value: { metadata: { phone_number_id: phoneId }, contacts: [{ wa_id: "2348012345678", profile: { name: "Tunde" } }], messages, ...extra } }] }],
});
const text = inboundMessages(call([{ id: "wamid.1", from: "2348012345678", timestamp: "1797600000", type: "text", text: { body: "  How much is the Hummer 2?  " } }]), "111");
check("a text is read, trimmed, with the sender's WhatsApp name", text.length === 1 && text[0].text === "How much is the Hummer 2?" && text[0].name === "Tunde" && text[0].isText, text);
check("its time is WhatsApp's", text[0]?.at.toISOString() === new Date(1797600000 * 1000).toISOString());
check("another number's messages are ignored", inboundMessages(call([{ id: "w", from: "2348012345678", type: "text", text: { body: "hi" } }], "999"), "111").length === 0);
check("delivery receipts are not messages", inboundMessages(call([], "111", { statuses: [{ id: "x", status: "read" }] }), "111").length === 0);
const voice = inboundMessages(call([{ id: "wamid.2", from: "2348012345678", type: "audio", audio: { id: "m" } }]), "111")[0];
check("a voice note is named, not dropped", voice && !voice.isText && /voice note/.test(voice.text), voice);
const photo = inboundMessages(call([{ id: "wamid.3", from: "2348012345678", type: "image", image: { caption: "Is this one available?" } }]), "111")[0];
check("a photo's caption is kept", photo && /photo/.test(photo.text) && /Is this one available\?/.test(photo.text), photo);
check("a sender that is not a number is ignored", inboundMessages(call([{ id: "w", from: "abc", type: "text", text: { body: "hi" } }]), "111").length === 0);
check("something that is not Meta's is nothing", inboundMessages({ hello: 1 }, "111").length === 0);
check("a Nigerian number reads the Nigerian way", displayNumber("2348055065825") === "+234 805 506 5825");
check("another country keeps its plus", displayNumber("447700900123") === "+447700900123");

console.log("Words");
const base = "https://sabicars.com";
check("a page link becomes words and the full address", toWhatsAppMarks("See the [40% Drive Plan](/drive-plan).", base) === `See the 40% Drive Plan: ${base}/drive-plan.`);
check("**bold** becomes *bold*", toWhatsAppMarks("This is **the one**.", base) === "This is *the one*.");
check("headings lose their marks", toWhatsAppMarks("## Price\n₦12m", base) === "Price\n₦12m");

const car = {
  slug: "2016-toyota-hiace-hummer-2",
  year: 2016,
  make: "Toyota",
  model: "Hiace",
  trim: "Hummer 2",
  priceMinor: 30_000_000_00,
  status: "available",
} as unknown as VehicleWithCover;
const bySlug = new Map([[car.slug, car]]);
const out = forWhatsApp("This one fits you.\n[[cars: 2016-toyota-hiace-hummer-2, 2099-made-up-car]]\n[[callback]]", bySlug, base);
check("a real car becomes its name, price and link", out.includes(`${base}/vehicles/2016-toyota-hiace-hummer-2`) && out.includes("₦"), out);
check("a car the model made up is never sent", !out.includes("2099"), out);
check("no directive syntax reaches the phone", !/\[\[|\]\]/.test(out), out);
check("a directive for a car not in stock leaves nothing behind", forWhatsApp("[[cars: nope]]", bySlug, base) === "");

const h = takeHandover("Thanks, a manager will reply here.\n[[handover: proposal, bus supply]]");
check("a handover is taken out of the reply", !h.text.includes("handover") && h.reasons[0] === "proposal, bus supply", h);
check("a bare handover still has a reason", takeHandover("ok [[handover]]").reasons[0] === "needs a person");

console.log(`\n${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
