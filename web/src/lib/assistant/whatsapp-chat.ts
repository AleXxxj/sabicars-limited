import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { assistantConversations, assistantMessages, staff } from "@/db/schema";
import { pushToStaff } from "@/lib/alerts";
import { reportAssistantFailure } from "@/lib/assistant/health";
import { knowledge, momentContext } from "@/lib/assistant/knowledge";
import { buyerMemory } from "@/lib/assistant/memory";
import { PERSONA } from "@/lib/assistant/prompt";
import { sellerWaitSeconds, staffPresent } from "@/lib/assistant/seller";
import { keepWaiting } from "@/lib/assistant/seller-room";
import { PHONE_IN_TEXT, summariseConversation } from "@/lib/assistant/summarise";
import { openMessage, sealMessage } from "@/lib/assistant/vault";
import { sabicarsDealerId } from "@/lib/leads";
import { siteUrl } from "@/lib/site";
import { displayNumber, markReadAndTyping, sendText, type Echo, type Inbound, type Line, type PastThread } from "@/lib/whatsapp";
import { lineFor, updateConnectedLine, connectedLine } from "@/lib/whatsapp-line";
import { forWhatsApp, takeHandover } from "@/lib/assistant/whatsapp-text";

/**
 * Sabi on WhatsApp: the same knowledge and the same rules as the chat on the
 * site, answering people who message Sabicars' WhatsApp number.
 *
 * Most messages are buyers, and Sabi answers them. Some are not: a supplier, a
 * dealer offering a bus on consignment, a company proposing a partnership, an
 * advert, a job seeker, a complaint, someone who has paid money. Sabi answers
 * those politely and gathers the facts, but never agrees, prices or promises
 * anything: it hands them to a person ([[handover: why]]), the team's phones
 * are pinged, and the chat waits in Admin, Conversations, where a person
 * replies and the reply goes out on WhatsApp.
 *
 * When Sabi cannot answer at all (no credit, or its provider is down), the
 * message goes to the team the same way, and the sender is told once.
 */

const MODEL = process.env.ASSISTANT_MODEL ?? "claude-sonnet-5";
/** WhatsApp lets a business reply freely for 24 hours after a person's last message; after a quiet day, a fresh conversation. */
const SAME_CHAT_HOURS = 24;
const HISTORY = 30;
/** A number that writes more than this in an hour is flooding, not buying. */
const PER_NUMBER_PER_HOUR = 40;
const DAILY_CAP = Number(process.env.ASSISTANT_DAILY_CAP ?? 4000);
/** Longer than this counts as no answer: the route is stopped at 60 seconds, and by then the message must be with the team. */
const ANSWER_MS = 40_000;

export const WHATSAPP_ROOM = `# You are on WhatsApp now
You are answering messages sent to Sabicars' official WhatsApp number. Everything above about the website chat applies, with these differences.
- There is no chat window, so no cards. When you would show cars, still write the directive on its own line ([[cars: slug]] or [[compare: slug, slug]]); it is turned into the car's name, price and link. Do not also write the link yourself.
- [[callback]] and [[race: ...]] do not work here. The team can already see this number, so if they want a call, say a person will call them on this number. To show the Hiace race, link the Hummer bus page instead.
- Write for WhatsApp: short lines, no headings, no tables. *Single asterisks* make bold. Links as [words](/path) are fine; they are turned into full addresses.
- They may send a voice note, a photo or a video. You cannot hear or see those yet. Say so kindly, ask them to type the question, and say a person will look at what they sent. Then add [[handover: sent a voice note or photo]].

# Not every message is a buyer
People also write to this number with proposals and requests that are not about buying a car: a dealer offering to sell a bus through Sabicars, a supplier, a company proposing a partnership or a fleet deal, an advert or a collaboration, an investor, a journalist, a job seeker, someone selling a car to Sabicars.
- Take each one seriously and answer warmly. Say in one line what Sabicars is, if it helps them.
- Ask for what a manager needs to decide, two or three things at most, one message at a time: their name and company, what exactly they propose, and how to reach them. If they are selling a car to Sabicars, follow what you know about selling to Sabicars.
- Never accept, agree, refuse, negotiate, price or promise anything on Sabicars' behalf. Never say a deal is possible or likely. Say a manager reads every proposal and will reply on this number.
- Once you have the facts, or straight away if they will not give them, add [[handover: proposal, in a few words]].

# When a person must take over
Add [[handover: why, in a few words]] on its own line at the end of your reply when any of these is true. It tells the team at once; the person never sees it.
- A proposal or anything that is not a buyer's question (above).
- A complaint, a dispute, or someone unhappy with Sabicars.
- Money: they say they paid, want a refund, ask about a reservation they made, or ask for account details to pay into. Never give account details yourself.
- They ask for a person, a manager or Christ D, or want to negotiate the price.
- They want to come and see a car, inspect it or test-drive it: say yes warmly with the address and hours, and hand over so the team books them in.
- You have said you do not know twice, or you are not sure what they want.
When you hand over, tell them plainly that a person on the team has been told and will reply here, during opening hours if it is late. Then keep helping with anything you can answer.`;

const SITE_PERSON_NOTE = "(A person on the Sabicars team wrote:)";

type Turn = { role: "user" | "assistant"; content: string };

function asTurns(rows: { role: string; content: string }[]): Turn[] {
  const turns: Turn[] = [];
  for (const r of rows) {
    const role: Turn["role"] = r.role === "user" ? "user" : "assistant";
    const content = r.role === "staff" ? `${SITE_PERSON_NOTE} ${openMessage(r.content)}` : openMessage(r.content);
    const last = turns.at(-1);
    if (last && last.role === role) last.content += `\n\n${content}`;
    else turns.push({ role, content });
  }
  while (turns[0]?.role === "assistant") turns.shift();
  return turns;
}

async function alertTeam(conversationId: string, dealerId: string, who: string, reasons: string[], said: string): Promise<void> {
  const people = await db
    .select({ id: staff.id })
    .from(staff)
    .where(and(eq(staff.dealerId, dealerId), eq(staff.isActive, true), eq(staff.receivesAlerts, true)));
  await pushToStaff(
    people.map((p) => p.id),
    {
      title: `WhatsApp: ${reasons[0]}`.slice(0, 80),
      body: `${who}: ${said.length > 120 ? `${said.slice(0, 117)}…` : said}`,
      url: `/admin/conversations/${conversationId}`,
      tag: `chat:${conversationId}`,
    },
  );
}

/** The conversation this number is in: the one from the last day, or a new one. */
async function conversationFor(dealerId: string, msg: Pick<Inbound, "from" | "at" | "name">) {
  const deviceId = `wa:${msg.from}`;
  const since = new Date(msg.at.getTime() - SAME_CHAT_HOURS * 3_600_000);
  const [open] = await db
    .select({
      id: assistantConversations.id,
      mode: assistantConversations.mode,
      lastStaffAt: assistantConversations.lastStaffAt,
      needsHuman: assistantConversations.needsHuman,
      lastMessageAt: assistantConversations.lastMessageAt,
    })
    .from(assistantConversations)
    .where(and(eq(assistantConversations.dealerId, dealerId), eq(assistantConversations.deviceId, deviceId), eq(assistantConversations.channel, "whatsapp")))
    .orderBy(desc(assistantConversations.lastMessageAt))
    .limit(1);
  if (open && open.lastMessageAt >= since) return { ...open, deviceId, isNew: false };
  const label = `WhatsApp ${displayNumber(msg.from)}${msg.name ? ` (${msg.name})` : ""}`;
  const [created] = await db
    .insert(assistantConversations)
    .values({ dealerId, channel: "whatsapp", deviceId, landingPath: label.slice(0, 300), mode: "assistant" })
    .returning({ id: assistantConversations.id });
  return { id: created.id, mode: "assistant", lastStaffAt: null, needsHuman: false, lastMessageAt: new Date(), deviceId, isNew: true };
}

/**
 * One message from WhatsApp, answered. Saved first, with WhatsApp's own id,
 * so a message Meta delivers twice is saved once and answered once.
 */
export async function answerWhatsApp(msg: Inbound): Promise<void> {
  const dealerId = await sabicarsDealerId();
  const room = await conversationFor(dealerId, msg);

  const inserted = await db
    .insert(assistantMessages)
    .values({ conversationId: room.id, role: "user", content: sealMessage(msg.text), externalId: msg.id, createdAt: msg.at })
    .onConflictDoNothing()
    .returning({ id: assistantMessages.id });
  if (!inserted.length) return; // Seen before: Meta delivered it twice.
  await db
    .update(assistantConversations)
    .set({ lastMessageAt: msg.at, messageCount: sql`${assistantConversations.messageCount} + 1` })
    .where(eq(assistantConversations.id, room.id));

  const who = msg.name ? `${msg.name} (${displayNumber(msg.from)})` : displayNumber(msg.from);

  /** Our side's line, saved once WhatsApp has taken it. */
  const say = async (content: string, externalId: string) => {
    const at = new Date();
    await db.insert(assistantMessages).values({ conversationId: room.id, role: "assistant", content: sealMessage(content), externalId, createdAt: at });
    await db
      .update(assistantConversations)
      .set({ lastMessageAt: at, messageCount: sql`${assistantConversations.messageCount} + 1` })
      .where(eq(assistantConversations.id, room.id));
  };

  /** Sabi cannot answer: the chat waits for a person and the team's phones ring. The sender is told so, unless they already know a person is coming. */
  const passToTeam = async (reason: string, line: Line | null) => {
    if (!(await keepWaiting(room.id, msg.at))) return; // A person has answered from the shop phone meanwhile.
    await alertTeam(room.id, dealerId, who, [reason], msg.text);
    if (!line || room.needsHuman) return;
    try {
      const text = `Thank you. Your message has gone to the Sabicars team, and a person will reply to you here${sellerWaitSeconds() === 0 ? " when the showroom opens" : ""}.`;
      await say(text, await sendText(msg.from, text, line));
    } catch (e) {
      console.error("[whatsapp] telling the sender failed", (e as Error).message); // The team knows, which is what matters.
    }
  };

  // A person on the team is in this chat: Sabi keeps quiet, and their phones hear the new line.
  if (staffPresent(room.lastStaffAt)) {
    await alertTeam(room.id, dealerId, who, ["new message in your chat"], msg.text);
    return;
  }

  const hourAgo = new Date(Date.now() - 3_600_000);
  const dayAgo = new Date(Date.now() - 86_400_000);
  const [[mine], [today]] = await Promise.all([
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(assistantMessages)
      .innerJoin(assistantConversations, eq(assistantConversations.id, assistantMessages.conversationId))
      .where(and(eq(assistantConversations.deviceId, room.deviceId), eq(assistantMessages.role, "user"), sql`${assistantMessages.createdAt} >= ${hourAgo.toISOString()}::timestamptz`)),
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(assistantMessages)
      .where(and(eq(assistantMessages.role, "user"), sql`${assistantMessages.createdAt} >= ${dayAgo.toISOString()}::timestamptz`)),
  ]);
  if (mine.n > PER_NUMBER_PER_HOUR) return; // Saved for the team to read; no more model calls this hour.

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key || today.n > DAILY_CAP) {
    await passToTeam("Sabi is off, a person must reply", await lineFor(msg.phoneNumberId));
    return;
  }

  const line = await lineFor(msg.phoneNumberId);
  if (!line) {
    await passToTeam("Sabi cannot send from this number, a person must reply", null);
    return;
  }
  void markReadAndTyping(msg.id, line);

  const { text: knowledgeText, bySlug } = await knowledge();
  const rows = await db
    .select({ role: assistantMessages.role, content: assistantMessages.content })
    .from(assistantMessages)
    .where(eq(assistantMessages.conversationId, room.id))
    .orderBy(desc(assistantMessages.createdAt))
    .limit(HISTORY);
  const history = asTurns(rows.reverse());
  if (history.at(-1)?.role !== "user") return;
  const memory = room.isNew ? await buyerMemory(dealerId, room.deviceId, room.id, bySlug).catch(() => null) : null;

  const question: Anthropic.MessageCreateParamsNonStreaming = {
    model: MODEL,
    max_tokens: 1000,
    system: [
      { type: "text", text: PERSONA },
      { type: "text", text: `# What you know — live from the showroom\n\n${knowledgeText}`, cache_control: { type: "ephemeral", ttl: "1h" } },
      { type: "text", text: WHATSAPP_ROOM },
      {
        type: "text",
        text: `# Right now\n${momentContext({ path: null, vehicle: null })}\nTheir WhatsApp name: ${msg.name ?? "not given"}. Their number is known to the team, so never ask for it.${room.mode === "seller" ? "\nThis chat has already been handed to a person on the team; they have been told. Keep helping, and do not hand over again for the same reason." : ""}`,
      },
      ...(memory ? [{ type: "text" as const, text: `# What you remember about this person\n${memory}` }] : []),
    ],
    messages: history,
  };
  let raw: string;
  try {
    const reply = await new Anthropic({ apiKey: key }).messages.create(question, { signal: AbortSignal.timeout(ANSWER_MS) });
    raw = reply.content.map((b) => (b.type === "text" ? b.text : "")).join("").trim();
    if (!raw) throw new Error("Sabi sent an empty reply");
  } catch (e) {
    console.error("[whatsapp] answering failed", (e as Error).message);
    await passToTeam("Sabi is off, a person must reply", line);
    await reportAssistantFailure(dealerId, e);
    return;
  }
  const { text: withoutHandover, reasons } = takeHandover(raw);
  const out = forWhatsApp(withoutHandover, bySlug, siteUrl());

  if (out) await say(raw, await sendText(msg.from, out, line));

  if (reasons.length) {
    // Handed to a person: the chat joins "Waiting for a person", and a reply from the admin goes out on WhatsApp.
    await db
      .update(assistantConversations)
      .set({ mode: "seller", needsHuman: true, awaitingSince: msg.at })
      .where(eq(assistantConversations.id, room.id));
    await alertTeam(room.id, dealerId, who, reasons, msg.text);
  }

  if (reasons.length || PHONE_IN_TEXT.test(msg.text) || /@/.test(msg.text) || rows.length % 4 === 0) {
    await summariseConversation(room.id, null).catch((e) => console.error("[whatsapp] summarising failed", e));
  }
}

/**
 * A message the team typed on the shop phone (the WhatsApp Business app),
 * after the number was connected. It is saved in the chat as the team's, and
 * Sabi keeps quiet in that chat while a person is in it, as it does for a
 * reply from Admin: two voices answering at once would confuse the buyer.
 */
export async function recordEcho(echo: Echo): Promise<void> {
  const dealerId = await sabicarsDealerId();
  const room = await conversationFor(dealerId, { from: echo.to, at: echo.at, name: null });
  const inserted = await db
    .insert(assistantMessages)
    .values({ conversationId: room.id, role: "staff", content: sealMessage(echo.text), externalId: echo.id, createdAt: echo.at })
    .onConflictDoNothing()
    .returning({ id: assistantMessages.id });
  if (!inserted.length) return;
  await db
    .update(assistantConversations)
    .set({
      mode: "seller",
      lastStaffAt: echo.at,
      awaitingSince: null,
      needsHuman: false,
      lastMessageAt: echo.at,
      messageCount: sql`${assistantConversations.messageCount} + 1`,
    })
    .where(eq(assistantConversations.id, room.id));
}

/** The label a copied past chat carries in Admin, so it is never mistaken for one Sabi had. */
const PAST_LABEL = "Past WhatsApp chat";

/**
 * Past chats from the shop phone, as Meta copies them over after the number
 * is connected (it sends them in parts, and may send a part twice). Each
 * number gets one conversation holding its past messages. Nobody is alerted
 * and Sabi does not answer them: they are there for the team to read, and to
 * choose who is worth a follow-up.
 */
export async function importPastChats(threads: PastThread[]): Promise<number> {
  if (!threads.length) return 0;
  const dealerId = await sabicarsDealerId();
  let added = 0;
  for (const t of threads) {
    const deviceId = `wa:${t.waId}`;
    const [existing] = await db
      .select({ id: assistantConversations.id })
      .from(assistantConversations)
      .where(
        and(
          eq(assistantConversations.dealerId, dealerId),
          eq(assistantConversations.deviceId, deviceId),
          eq(assistantConversations.channel, "whatsapp"),
          sql`${assistantConversations.landingPath} LIKE ${`${PAST_LABEL}%`}`,
        ),
      )
      .limit(1);
    const sorted = [...t.messages].sort((a, b) => a.at.getTime() - b.at.getTime());
    const first = sorted[0].at;
    const last = sorted.at(-1)!.at;
    // When the team last wrote from the phone: if that was minutes ago, Sabi stays out of the chat as it would after an Admin reply.
    const teamLast = sorted.filter((m) => !m.fromThem).at(-1)?.at ?? null;
    const id =
      existing?.id ??
      (
        await db
          .insert(assistantConversations)
          .values({ dealerId, channel: "whatsapp", deviceId, landingPath: `${PAST_LABEL} · ${displayNumber(t.waId)}`, mode: "assistant", createdAt: first, lastMessageAt: last })
          .returning({ id: assistantConversations.id })
      )[0].id;
    const rows = await db
      .insert(assistantMessages)
      .values(sorted.map((m) => ({ conversationId: id, role: m.fromThem ? "user" : "staff", content: sealMessage(m.text), externalId: m.id, createdAt: m.at })))
      .onConflictDoNothing()
      .returning({ id: assistantMessages.id });
    if (!rows.length) continue;
    added += rows.length;
    await db
      .update(assistantConversations)
      .set({
        messageCount: sql`${assistantConversations.messageCount} + ${rows.length}`,
        lastMessageAt: sql`GREATEST(${assistantConversations.lastMessageAt}, ${last.toISOString()}::timestamptz)`,
        createdAt: sql`LEAST(${assistantConversations.createdAt}, ${first.toISOString()}::timestamptz)`,
        ...(teamLast ? { lastStaffAt: sql`GREATEST(${assistantConversations.lastStaffAt}, ${teamLast.toISOString()}::timestamptz)` } : {}),
      })
      .where(eq(assistantConversations.id, id));
  }
  return added;
}

/** Keeps count, on the WhatsApp page in Admin, of how much of the past Meta has sent. */
export async function notePastChats(added: number, progress: number | null, declined: boolean): Promise<void> {
  const line = await connectedLine(true);
  if (!line) return;
  await updateConnectedLine({
    pastChatsImported: (line.pastChatsImported ?? 0) + added,
    ...(progress === 100 ? { historyDone: true } : {}),
    ...(declined ? { historyDeclined: true } : {}),
  });
}
