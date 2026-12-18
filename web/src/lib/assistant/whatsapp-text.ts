import { comparePath, parseDirective } from "@/lib/assistant/parts";
import { depositMinorFor } from "@/lib/drive-plan";
import { formatNaira } from "@/lib/money";
import type { VehicleWithCover } from "@/lib/repositories/vehicles";
import { vehicleTitle } from "@/lib/vehicle";
import { toWhatsAppMarks } from "@/lib/whatsapp";

/** Sabi's words made into a WhatsApp message. No database, no server-only imports: tested by scripts/verify-whatsapp.ts. */

/** The handover reasons in a reply, and the reply without them. */
export function takeHandover(text: string): { text: string; reasons: string[] } {
  const reasons: string[] = [];
  const rest = text.replace(/\[\[\s*handover\s*(?::\s*([^\]]*))?\]\]/gi, (_, why?: string) => {
    reasons.push((why ?? "").trim() || "needs a person");
    return "";
  });
  return { text: rest, reasons };
}

/**
 * Sabi's reply as WhatsApp shows it: each [[cars]] line becomes the car's
 * name, price, deposit and link, checked against today's stock (a slug the
 * model got wrong is dropped, never sent); [[compare]] becomes the comparison
 * page; directives WhatsApp cannot show disappear.
 */
export function forWhatsApp(text: string, bySlug: Map<string, VehicleWithCover>, baseUrl: string): string {
  const carLine = (v: VehicleWithCover) => {
    const price = v.priceMinor ? formatNaira(v.priceMinor) : "price on request";
    const deposit = depositMinorFor(v.priceMinor, v.year);
    const down = deposit ? ` · ${formatNaira(deposit)} down on the Drive Plan` : "";
    const flag = v.status === "reserved" ? " · reserved" : "";
    return `*${vehicleTitle(v)}* · ${price}${down}${flag}\n${baseUrl}/vehicles/${v.slug}`;
  };
  const replaced = text.replace(/\[\[([^\]]*)\]\]/g, (_, inner: string) => {
    const d = parseDirective(inner);
    if (!d || d.kind === "callback" || d.kind === "race") return "";
    const cars = d.slugs.map((s) => bySlug.get(s)).filter((v) => v !== undefined);
    if (!cars.length) return "";
    if (d.kind === "compare" && cars.length >= 2) return `Side by side: ${baseUrl}${comparePath(cars.map((c) => c.slug))}`;
    return cars.map(carLine).join("\n\n");
  });
  return toWhatsAppMarks(replaced, baseUrl);
}
