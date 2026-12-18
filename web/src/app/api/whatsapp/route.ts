import { after, NextResponse, type NextRequest } from "next/server";
import { answerWhatsApp } from "@/lib/assistant/whatsapp-chat";
import { inboundMessages, signatureValid, whatsappConfigured } from "@/lib/whatsapp";

/**
 * The address Meta calls for Sabicars' WhatsApp number (the "webhook").
 *
 * GET, once, when the webhook is set up in Meta's dashboard: Meta sends the
 * verify phrase and a challenge, and we repeat the challenge back only if the
 * phrase is ours.
 *
 * POST, every time someone messages the number: the body is checked against
 * Meta's signature, answered "200" at once (Meta resends anything it waits
 * too long for), and the reply is written afterwards.
 */

export const maxDuration = 60;

export function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const expected = process.env.WHATSAPP_VERIFY_TOKEN;
  if (expected && q.get("hub.mode") === "subscribe" && q.get("hub.verify_token") === expected) {
    return new Response(q.get("hub.challenge") ?? "", { status: 200, headers: { "Content-Type": "text/plain" } });
  }
  return new Response("Forbidden", { status: 403 });
}

export async function POST(request: NextRequest) {
  if (!whatsappConfigured()) return NextResponse.json({ error: "WhatsApp is not switched on." }, { status: 503 });
  const raw = await request.text();
  if (!signatureValid(raw, request.headers.get("x-hub-signature-256"), process.env.WHATSAPP_APP_SECRET)) {
    return NextResponse.json({ error: "Signature does not match." }, { status: 401 });
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: true });
  }
  const messages = inboundMessages(body, process.env.WHATSAPP_PHONE_NUMBER_ID);
  if (messages.length) {
    after(async () => {
      // One at a time and in order: two lines sent together are answered as a conversation, not twice in parallel.
      for (const m of messages.sort((a, b) => a.at.getTime() - b.at.getTime())) {
        try {
          await answerWhatsApp(m);
        } catch (e) {
          console.error("[whatsapp] answering failed", (e as Error).message);
        }
      }
    });
  }
  return NextResponse.json({ ok: true });
}
