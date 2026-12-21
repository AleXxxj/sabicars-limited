"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { audit } from "@/lib/audit";
import { can, requireStaff } from "@/lib/auth";
import { connectedLine, GRAPH, permanentTokenReaches, saveConnectedLine, updateConnectedLine } from "@/lib/whatsapp-line";

/**
 * The second half of "Connect WhatsApp" in Admin. Meta's sign-up window has
 * already run in the owner's browser and handed back a one-time code (it
 * lasts five minutes) and the WhatsApp account it set up. Here, on the
 * server, where the app secret lives:
 *
 *  1. the code is swapped for a token that can send as that number;
 *  2. our app is told to receive that account's messages (subscribed_apps);
 *  3. the number and its token are saved (the token sealed);
 *  4. Meta is asked, once, to copy the phone's contacts and then its past chats.
 *     Each may be asked only once and only within 24 hours of connecting.
 *
 * The number keeps working in the WhatsApp Business app on the shop phone
 * (Meta's "coexistence"), so it is never registered again here.
 */

export interface ConnectResult {
  ok: boolean;
  message: string;
}

const input = z.object({
  code: z.string().min(10).max(2000),
  wabaId: z.string().regex(/^\d{5,25}$/),
  phoneNumberId: z.string().regex(/^\d{5,25}$/).optional(),
});

const APP_ID = process.env.NEXT_PUBLIC_META_APP_ID ?? "1741443140822331";

async function graphJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(20_000) });
  const json = (await res.json().catch(() => null)) as (T & { error?: { message?: string; code?: number } }) | null;
  if (!res.ok || !json || json.error) {
    // Meta's error text never contains the token or the secret.
    throw new Error(`${json?.error?.code ?? res.status}: ${json?.error?.message ?? "no answer"}`);
  }
  return json;
}

export async function connectWhatsApp(raw: { code: string; wabaId: string; phoneNumberId?: string }): Promise<ConnectResult> {
  const me = await requireStaff();
  if (!can.manageStaff(me)) return { ok: false, message: "Only the owner can connect the WhatsApp number." };
  const parsed = input.safeParse(raw);
  if (!parsed.success) return { ok: false, message: "Meta did not hand back what we need. Try again from the start." };
  const secret = process.env.WHATSAPP_APP_SECRET;
  if (!secret) return { ok: false, message: "WHATSAPP_APP_SECRET is not set on the site." };
  const { code, wabaId } = parsed.data;

  // 1. The code for a token.
  let token: string;
  try {
    const q = new URLSearchParams({ client_id: APP_ID, client_secret: secret, code });
    token = (await graphJson<{ access_token: string }>(`${GRAPH}/oauth/access_token?${q}`)).access_token;
  } catch (e) {
    return { ok: false, message: `Meta would not give a token for this number (${(e as Error).message}). The code lasts 5 minutes: start again.` };
  }
  const auth = { Authorization: `Bearer ${token}` };

  // Which number, if the window did not say.
  let phoneNumberId = parsed.data.phoneNumberId;
  if (!phoneNumberId) {
    try {
      const list = await graphJson<{ data: { id: string }[] }>(`${GRAPH}/${wabaId}/phone_numbers?fields=id`, { headers: auth });
      phoneNumberId = list.data[0]?.id;
    } catch (e) {
      return { ok: false, message: `Connected, but the number could not be read (${(e as Error).message}).` };
    }
    if (!phoneNumberId) return { ok: false, message: "Meta set up the account but no number is in it. Try again and choose the shop number." };
  }

  // 2. Our app hears this account's messages.
  try {
    await graphJson(`${GRAPH}/${wabaId}/subscribed_apps`, { method: "POST", headers: auth });
  } catch (e) {
    return { ok: false, message: `Meta did not let Sabi listen to this number (${(e as Error).message}).` };
  }

  const info = await graphJson<{ display_phone_number?: string; verified_name?: string; is_on_biz_app?: boolean }>(
    `${GRAPH}/${phoneNumberId}?fields=display_phone_number,verified_name,is_on_biz_app`,
    { headers: auth },
  ).catch(() => ({}) as { display_phone_number?: string; verified_name?: string; is_on_biz_app?: boolean });

  // 3. Saved before the copies are asked for: their webhooks need to know the number is ours.
  const base = {
    phoneNumberId,
    wabaId,
    display: info.display_phone_number ?? phoneNumberId,
    name: info.verified_name ?? null,
    token,
    connectedAt: new Date().toISOString(),
    connectedBy: me.email,
    contactsSync: "not asked",
    historySync: "not asked",
    pastChatsImported: 0,
  };
  try {
    await saveConnectedLine(base);
  } catch (e) {
    return { ok: false, message: (e as Error).message };
  }

  // 4. Contacts, then past chats: Meta's order. Only for a number that stays on the WhatsApp Business app.
  const sync = async (syncType: string) => {
    try {
      const r = await graphJson<{ request_id?: string }>(`${GRAPH}/${phoneNumberId}/smb_app_data`, {
        method: "POST",
        headers: { ...auth, "Content-Type": "application/json" },
        body: JSON.stringify({ messaging_product: "whatsapp", sync_type: syncType }),
      });
      return `asked ${new Date().toISOString()}${r.request_id ? ` (request ${r.request_id})` : ""}`;
    } catch (e) {
      return `refused: ${(e as Error).message}`;
    }
  };
  let contactsSync = "not asked: the number is not on the WhatsApp Business app";
  let historySync = contactsSync;
  if (info.is_on_biz_app !== false) {
    contactsSync = await sync("smb_app_state_sync");
    historySync = await sync("history");
  }
  // The sign-up's token lasts 60 days; the permanent one is used as soon as it can reach the number.
  const usePermanentToken = await permanentTokenReaches(phoneNumberId);
  await saveConnectedLine({ ...base, contactsSync, historySync, usePermanentToken });

  await audit(me, "whatsapp_line", phoneNumberId, "connect", { number: base.display, waba: wabaId, contactsSync, historySync });
  revalidatePath("/admin/whatsapp");
  return {
    ok: true,
    message: `Connected ${base.display}. Sabi now answers messages to it. ${historySync.startsWith("asked") ? "Meta is copying the past chats; they appear in Conversations over the next minutes." : `Past chats: ${historySync}.`}`,
  };
}

/**
 * After the owner assigns the new WhatsApp account to the "Sabi WhatsApp"
 * system user: checks the permanent token reaches the number, and switches to
 * it, so nothing stops when the sign-up's 60-day token runs out.
 */
export async function switchToPermanentToken(): Promise<ConnectResult> {
  const me = await requireStaff();
  if (!can.manageStaff(me)) return { ok: false, message: "Only the owner can change this." };
  const line = await connectedLine(true);
  if (!line) return { ok: false, message: "No number is connected yet." };
  if (!(await permanentTokenReaches(line.phoneNumberId))) {
    return {
      ok: false,
      message: "The permanent token cannot reach this number yet. In Business settings, System users, Sabi WhatsApp, Assign assets, give it the new WhatsApp account (full control), then try again.",
    };
  }
  await updateConnectedLine({ usePermanentToken: true });
  await audit(me, "whatsapp_line", line.phoneNumberId, "permanent_token", { usePermanentToken: [false, true] });
  revalidatePath("/admin/whatsapp");
  return { ok: true, message: "Done: Sabi now sends with the permanent token. It never expires." };
}
