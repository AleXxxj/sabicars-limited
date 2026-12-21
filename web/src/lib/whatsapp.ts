import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Sabicars' WhatsApp number, through Meta's WhatsApp Cloud API.
 *
 * Meta calls /api/whatsapp when someone messages the number, and we answer by
 * calling Meta back. Four settings, all in the environment, none in the code:
 *
 *   WHATSAPP_API_TOKEN        sends messages as Sabicars (a password: never logged)
 *   WHATSAPP_PHONE_NUMBER_ID  which number sends them (Meta's id, not the phone number)
 *   WHATSAPP_APP_SECRET       proves a call really came from Meta
 *   WHATSAPP_VERIFY_TOKEN     the phrase Meta repeats back once, when the webhook is set up
 *
 * Once Sabicars' own number is connected from Admin, WhatsApp (lib/whatsapp-line.ts),
 * replies go out through that number with its own token; the four settings
 * above remain the test number's.
 *
 * Plain functions, no database, so they can be tested on their own.
 */

const GRAPH = "https://graph.facebook.com/v25.0";
/** WhatsApp refuses a text over 4096 characters. */
const MAX_TEXT = 4096;

/** A number messages are sent from: Meta's id for it and the token that may send as it. */
export interface Line {
  phoneNumberId: string;
  token: string;
}

/** The test number, from the environment. */
export function envLine(): Line | null {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const token = process.env.WHATSAPP_API_TOKEN;
  return phoneNumberId && token ? { phoneNumberId, token } : null;
}

export function whatsappConfigured(): boolean {
  return Boolean(process.env.WHATSAPP_API_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID && process.env.WHATSAPP_APP_SECRET);
}

/**
 * True when the body was signed by Meta with our app secret. The header is
 * "sha256=" and the HMAC-SHA256 of the raw body, in hex. Compared in constant
 * time, and checked against the bytes as they arrived: parsed and re-written
 * JSON would not match.
 */
export function signatureValid(rawBody: string, header: string | null, secret: string | undefined): boolean {
  if (!secret || !header?.startsWith("sha256=")) return false;
  const given = Buffer.from(header.slice(7), "hex");
  const expected = createHmac("sha256", secret).update(rawBody, "utf8").digest();
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** One message someone sent to the number, as far as we act on it. */
export interface Inbound {
  /** WhatsApp's id for the message (wamid): Meta can deliver the same one twice. */
  id: string;
  /** The sender's number as WhatsApp proves it: digits only, country code first. */
  from: string;
  /** The name on their WhatsApp profile, if they have one. */
  name: string | null;
  /** The words, or a short note of what they sent that is not words. */
  text: string;
  /** False for a voice note, photo or the like: Sabi cannot see or hear it yet. */
  isText: boolean;
  at: Date;
  /** Which of our numbers it was sent to: the reply goes out from the same one. */
  phoneNumberId: string;
}

interface WebhookBody {
  object?: string;
  entry?: {
    changes?: {
      field?: string;
      value?: {
        metadata?: { phone_number_id?: string; display_phone_number?: string };
        message_echoes?: EchoMessage[];
        history?: HistoryChunk[];
        contacts?: { wa_id?: string; profile?: { name?: string } }[];
        messages?: {
          id?: string;
          from?: string;
          timestamp?: string;
          type?: string;
          text?: { body?: string };
          button?: { text?: string };
          interactive?: { button_reply?: { title?: string }; list_reply?: { title?: string } };
          image?: { caption?: string };
          video?: { caption?: string };
          document?: { caption?: string; filename?: string };
        }[];
      };
    }[];
  }[];
}

/** A message the team sent from the WhatsApp Business app on the shop phone (Meta calls it an "echo"). */
interface EchoMessage {
  id?: string;
  from?: string;
  to?: string;
  timestamp?: string;
  type?: string;
  text?: { body?: string };
  image?: { caption?: string };
  video?: { caption?: string };
  document?: { caption?: string; filename?: string };
}

interface HistoryMessage extends EchoMessage {
  from_user_id?: string;
}

interface HistoryChunk {
  metadata?: { phase?: number; chunk_order?: number; progress?: number };
  threads?: { id?: string; context?: { wa_id?: string }; messages?: HistoryMessage[] }[];
  errors?: { code?: number; message?: string }[];
}

const NOT_TEXT: Record<string, string> = {
  audio: "a voice note",
  image: "a photo",
  video: "a video",
  document: "a document",
  sticker: "a sticker",
  location: "a location",
  contacts: "a contact card",
  media_placeholder: "a photo or file",
};

const wanted = (ids: string | string[] | undefined) => (ids === undefined ? null : new Set(Array.isArray(ids) ? ids : [ids]));

/** The words of a message, or a short note of what it was when it is not words. */
function wordsOf(m: EchoMessage & { button?: { text?: string }; interactive?: { button_reply?: { title?: string }; list_reply?: { title?: string } } }, who: "They" | "The team"): { text: string; isText: boolean } {
  const type = m.type ?? "unknown";
  const words =
    type === "text"
      ? m.text?.body
      : type === "button"
        ? m.button?.text
        : type === "interactive"
          ? (m.interactive?.button_reply?.title ?? m.interactive?.list_reply?.title)
          : undefined;
  const caption = m.image?.caption ?? m.video?.caption ?? m.document?.caption;
  if (words?.trim()) return { text: words.trim().slice(0, 1500), isText: true };
  return {
    text: `[${who} sent ${NOT_TEXT[type] ?? "something that is not text"}${caption?.trim() ? `, with the words: ${caption.trim()}` : ""}]`.slice(0, 1500),
    isText: false,
  };
}

const when = (timestamp: string | undefined) => {
  const seconds = Number(timestamp);
  return Number.isFinite(seconds) && seconds > 0 ? new Date(seconds * 1000) : new Date();
};

/**
 * The messages in one call from Meta, for our number only. Delivery and read
 * receipts ("statuses") arrive on the same address and are not messages.
 */
export function inboundMessages(body: unknown, phoneNumberIds: string | string[] | undefined): Inbound[] {
  const b = body as WebhookBody;
  if (b?.object !== "whatsapp_business_account" || !Array.isArray(b.entry)) return [];
  const ours = wanted(phoneNumberIds);
  const out: Inbound[] = [];
  for (const entry of b.entry) {
    for (const change of entry.changes ?? []) {
      if (change.field !== "messages" || !change.value) continue;
      const v = change.value;
      const phoneNumberId = v.metadata?.phone_number_id ?? "";
      if (ours && !ours.has(phoneNumberId)) continue;
      for (const m of v.messages ?? []) {
        if (!m.id || !m.from || !/^\d{6,15}$/.test(m.from)) continue;
        const name = v.contacts?.find((c) => c.wa_id === m.from)?.profile?.name?.trim() || null;
        const { text, isText } = wordsOf(m, "They");
        out.push({ id: m.id, from: m.from, name, text, isText, at: when(m.timestamp), phoneNumberId });
      }
    }
  }
  return out;
}

/** A message the team sent from the shop phone's WhatsApp Business app, to one person. */
export interface Echo {
  id: string;
  /** The person it went to: digits only. */
  to: string;
  text: string;
  at: Date;
  phoneNumberId: string;
}

/**
 * Messages typed on the shop phone after the number is connected. Sabi does
 * not answer these; they tell us a person is in the chat, so Sabi keeps quiet.
 */
export function echoMessages(body: unknown, phoneNumberIds: string | string[] | undefined): Echo[] {
  const b = body as WebhookBody;
  if (b?.object !== "whatsapp_business_account" || !Array.isArray(b.entry)) return [];
  const ours = wanted(phoneNumberIds);
  const out: Echo[] = [];
  for (const entry of b.entry) {
    for (const change of entry.changes ?? []) {
      if (change.field !== "smb_message_echoes" || !change.value) continue;
      const phoneNumberId = change.value.metadata?.phone_number_id ?? "";
      if (ours && !ours.has(phoneNumberId)) continue;
      for (const m of change.value.message_echoes ?? []) {
        // Edits and deletions of an earlier message are not new words.
        if (!m.id || !m.to || !/^\d{6,15}$/.test(m.to) || m.type === "revoke" || m.type === "edit") continue;
        out.push({ id: m.id, to: m.to, text: wordsOf(m, "The team").text, at: when(m.timestamp), phoneNumberId });
      }
    }
  }
  return out;
}

/** One past chat from the shop phone, as Meta copies it over when the number is connected. */
export interface PastThread {
  /** The other person's number: digits only. */
  waId: string;
  messages: { id: string; fromThem: boolean; text: string; at: Date }[];
}

/**
 * The past chats Meta sends, in parts, after the number is connected (up to
 * six months; group chats are not included). `declined` is true when the
 * owner chose not to share the history.
 */
export function pastChats(body: unknown, phoneNumberIds: string | string[] | undefined): { threads: PastThread[]; declined: boolean; progress: number | null } {
  const b = body as WebhookBody;
  const result = { threads: [] as PastThread[], declined: false, progress: null as number | null };
  if (b?.object !== "whatsapp_business_account" || !Array.isArray(b.entry)) return result;
  const ours = wanted(phoneNumberIds);
  for (const entry of b.entry) {
    for (const change of entry.changes ?? []) {
      if (change.field !== "history" || !change.value) continue;
      const phoneNumberId = change.value.metadata?.phone_number_id ?? "";
      if (ours && !ours.has(phoneNumberId)) continue;
      for (const chunk of change.value.history ?? []) {
        if (chunk.errors?.some((e) => e.code === 2593109)) result.declined = true;
        const p = chunk.metadata?.progress;
        if (typeof p === "number") result.progress = Math.max(result.progress ?? 0, p);
        for (const t of chunk.threads ?? []) {
          const waId = t.context?.wa_id ?? "";
          if (!/^\d{6,15}$/.test(waId)) continue; // Kept by number; a chat with no number cannot be answered.
          const messages: PastThread["messages"] = [];
          for (const m of t.messages ?? []) {
            if (!m.id || m.type === "revoke" || m.type === "edit") continue;
            const fromThem = Boolean(m.from_user_id) || m.from === waId;
            messages.push({ id: m.id, fromThem, text: wordsOf(m, fromThem ? "They" : "The team").text, at: when(m.timestamp) });
          }
          if (messages.length) result.threads.push({ waId, messages });
        }
      }
    }
  }
  return result;
}

/** "2348055065825" → "+234 805 506 5825": how staff read a Nigerian number; other countries just get the plus. */
export function displayNumber(waId: string): string {
  const ng = /^234(\d{3})(\d{3})(\d{4})$/.exec(waId);
  return ng ? `+234 ${ng[1]} ${ng[2]} ${ng[3]}` : `+${waId}`;
}

/**
 * Markdown as the model writes it, made into WhatsApp's own marks: **bold** is
 * *bold* there, and a link shows as its words followed by the full address,
 * because WhatsApp only makes a bare address tappable.
 */
export function toWhatsAppMarks(text: string, baseUrl: string): string {
  return text
    .replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, (_, words: string, path: string) => `${words}: ${baseUrl}${path}`)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, words: string, url: string) => `${words}: ${url}`)
    .replace(/\*\*([^*\n]+)\*\*/g, "*$1*")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

async function graph(line: Line | null, path: string, payload: unknown): Promise<Response> {
  if (!line) throw new Error("WhatsApp is not switched on: no number to send from.");
  return fetch(`${GRAPH}/${line.phoneNumberId}/${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${line.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15_000),
  });
}

/**
 * Sends a text to a number that has written to us. Within 24 hours of their
 * last message WhatsApp allows any reply; after that only approved templates,
 * which this does not send. Returns WhatsApp's id for the message, or throws.
 */
export async function sendText(to: string, text: string, line: Line | null = envLine()): Promise<string> {
  const body = text.length > MAX_TEXT ? `${text.slice(0, MAX_TEXT - 1)}…` : text;
  // Local testing only: the message is printed, not sent. Ignored in production, whatever the setting says.
  if (process.env.WHATSAPP_DRY_RUN === "1" && process.env.NODE_ENV !== "production") {
    console.log(`[whatsapp dry run] to +${to}:\n${body}\n`);
    return `wamid.dry.${Date.now()}.${Math.random().toString(36).slice(2)}`;
  }
  const res = await graph(line, "messages", {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to,
    type: "text",
    text: { body, preview_url: /https?:\/\//.test(body) },
  });
  const json = (await res.json().catch(() => null)) as { messages?: { id?: string }[]; error?: { message?: string; code?: number } } | null;
  if (!res.ok || !json?.messages?.[0]?.id) {
    // Meta's error says what went wrong (expired token, number not allowed) and never contains the token itself.
    throw new Error(`WhatsApp refused the message: ${json?.error?.code ?? res.status} ${json?.error?.message ?? ""}`.trim());
  }
  return json.messages[0].id;
}

/** Two blue ticks and "typing…" on their phone while Sabi writes. Best effort: a failure here changes nothing. */
export async function markReadAndTyping(messageId: string, line: Line | null = envLine()): Promise<void> {
  if (process.env.WHATSAPP_DRY_RUN === "1" && process.env.NODE_ENV !== "production") return;
  await graph(line, "messages", {
    messaging_product: "whatsapp",
    status: "read",
    message_id: messageId,
    typing_indicator: { type: "text" },
  }).catch(() => undefined);
}
