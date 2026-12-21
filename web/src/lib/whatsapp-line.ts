import "server-only";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { settings } from "@/db/schema";
import { openMessage, sealMessage, vaultReady } from "@/lib/assistant/vault";
import { sabicarsDealerId } from "@/lib/leads";
import { envLine, type Line } from "@/lib/whatsapp";

/**
 * Which WhatsApp number Sabi answers on.
 *
 * Until the owner connects Sabicars' own number (Admin, WhatsApp), it is
 * Meta's test number from the environment. Once connected, the number's id
 * and the token Meta gave for it are kept in `settings` under one key. The
 * token is sealed like chat messages (lib/assistant/vault.ts), so a copy of
 * the database alone cannot send as Sabicars.
 *
 * Both numbers are listened to: the test number keeps working for tests.
 */

const KEY = "whatsapp_line";
export const GRAPH = "https://graph.facebook.com/v25.0";

export interface ConnectedLine {
  phoneNumberId: string;
  wabaId: string;
  /** As Meta shows it, e.g. "+234 805 506 5825". */
  display: string;
  /** The business name WhatsApp shows people, if Meta gave one. */
  name: string | null;
  /** Sealed. The token Meta's sign-up gave; it lasts 60 days. */
  token: string;
  /**
   * True once the site's permanent token (WHATSAPP_API_TOKEN, the "Sabi WhatsApp"
   * system user's) can send as this number: then that one is used, and the 60-day
   * token running out changes nothing. It can, once the owner assigns this
   * WhatsApp account to that system user in Business settings.
   */
  usePermanentToken?: boolean;
  connectedAt: string;
  connectedBy: string;
  /** Meta's answer to "copy the contacts" and "copy the past chats", each asked once. */
  contactsSync: string;
  historySync: string;
  /** Past chats copied so far, and whether Meta says it has sent everything. */
  pastChatsImported?: number;
  historyDone?: boolean;
  historyDeclined?: boolean;
}

let cached: { at: number; line: ConnectedLine | null } | null = null;
const CACHE_MS = 60_000;

export async function connectedLine(fresh = false): Promise<ConnectedLine | null> {
  if (!fresh && cached && Date.now() - cached.at < CACHE_MS) return cached.line;
  const dealerId = await sabicarsDealerId();
  const [row] = await db
    .select({ value: settings.value })
    .from(settings)
    .where(and(eq(settings.dealerId, dealerId), eq(settings.key, KEY)))
    .limit(1);
  const line = (row?.value as ConnectedLine | undefined) ?? null;
  cached = { at: Date.now(), line };
  return line;
}

export async function saveConnectedLine(line: Omit<ConnectedLine, "token"> & { token: string }, tokenIsPlain = true): Promise<void> {
  if (tokenIsPlain && !vaultReady()) throw new Error("ASSISTANT_MESSAGES_KEY is not set, so the token cannot be stored safely.");
  const dealerId = await sabicarsDealerId();
  const value: ConnectedLine = { ...line, token: tokenIsPlain ? sealMessage(line.token) : line.token };
  await db
    .insert(settings)
    .values({ dealerId, key: KEY, value })
    .onConflictDoUpdate({ target: [settings.dealerId, settings.key], set: { value, updatedAt: new Date() } });
  cached = { at: Date.now(), line: value };
}

/** Updates a few fields of the stored line (counts, sync state) without touching the token. */
export async function updateConnectedLine(patch: Partial<Omit<ConnectedLine, "token">>): Promise<void> {
  const current = await connectedLine(true);
  if (!current) return;
  await saveConnectedLine({ ...current, ...patch }, false);
}

/** The number to send from: the one a message came in on, or, for a reply from Admin, Sabicars' own when connected. */
export async function lineFor(phoneNumberId?: string): Promise<Line | null> {
  const env = envLine();
  if (phoneNumberId && env?.phoneNumberId === phoneNumberId) return env;
  const own = await connectedLine().catch(() => null);
  if (own && (!phoneNumberId || own.phoneNumberId === phoneNumberId)) {
    if (own.usePermanentToken && process.env.WHATSAPP_API_TOKEN) return { phoneNumberId: own.phoneNumberId, token: process.env.WHATSAPP_API_TOKEN };
    const token = openMessage(own.token);
    if (token && !token.startsWith("[sealed")) return { phoneNumberId: own.phoneNumberId, token };
  }
  return phoneNumberId ? null : env;
}

/** Every number whose messages are ours to answer. */
export async function ourPhoneNumberIds(): Promise<string[]> {
  const ids = new Set<string>();
  const env = envLine();
  if (env) ids.add(env.phoneNumberId);
  const own = await connectedLine().catch(() => null);
  if (own) ids.add(own.phoneNumberId);
  return [...ids];
}

/** Whether the permanent token can act for this number: it reads the number's details with it. */
export async function permanentTokenReaches(phoneNumberId: string): Promise<boolean> {
  const token = process.env.WHATSAPP_API_TOKEN;
  if (!token) return false;
  const res = await fetch(`${GRAPH}/${phoneNumberId}?fields=id`, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(15_000) }).catch(() => null);
  return Boolean(res?.ok);
}
