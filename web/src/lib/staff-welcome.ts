import { site } from "./site";

/**
 * The emails a new member of staff gets: the welcome (congratulations, what their work is, a button to choose their
 * own password, and a short tour of the staff app), and, if they have not chosen one by a set time, a reminder with
 * the same button. scripts/invite-staff.mts builds both and writes them to the outbox, which the minute job sends;
 * choosing a password takes the reminder back out (lib/staff-invites.ts). Plain functions of what they are given
 * (no database, nothing server-only), so the script can show them before anything is sent.
 *
 * The same dark template as every Sabicars email (lib/ledger-notify.ts, lib/viewing-reminders.ts).
 */

export interface StaffWelcome {
  to: string;
  firstName: string;
  role: "owner" | "manager" | "sales";
  /** Their work, one line each, in the words of whoever hired them. */
  duties: string[];
  /** The one-time "Set your password" link. */
  link: string;
  /** When the link stops working; undefined means "within one hour" of being sent. */
  linkUntil?: Date;
  /** The site's address, e.g. https://sabicars.com: the logo and the sign-in address come from it. */
  siteUrl: string;
  /** Who to ask for a new link, e.g. a manager's first name. */
  contact?: string;
  /** Whether new enquiries alert them; only then does the tour ask them to turn alerts on. */
  alerts: boolean;
}

/** Escapes text for HTML. The same as esc() in lib/email.ts, which is server-only and so cannot be loaded by a script. */
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const TEAM: Record<StaffWelcome["role"], string> = { owner: "Owner", manager: "Management team", sales: "Sales team" };

const hostOf = (url: string) => url.replace(/^https?:\/\//, "");

/** "Monday 30 November at 2:30 am", in Lagos time. */
function lagosMoment(d: Date): string {
  const day = d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Africa/Lagos" });
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Africa/Lagos" }).toLowerCase();
  return `${day} at ${time}`;
}

/** How long the button works, and who to ask once it has stopped. */
function linkNote(m: StaffWelcome): string {
  const life = m.linkUntil ? `until ${lagosMoment(m.linkUntil)}` : "within one hour";
  return `The link works once, ${life}. If it has stopped working, ask ${m.contact?.trim() || "your manager"} to send you a new one.`;
}

/** The tour: one line per screen a new member of staff will use, in the order they meet them. */
function tour(m: StaffWelcome): { name: string; text: string }[] {
  const host = hostOf(m.siteUrl);
  return [
    { name: "Sign in", text: `Go to ${host}/admin/login and use this email address and your password.` },
    {
      name: "Enquiries",
      text: "Questions and requests from buyers. Open one, call or message the buyer, then set its status and add a note, so the team can see where it stands.",
    },
    { name: "Conversations", text: "Buyers chatting from a car's page. Reply there and the buyer sees it at once." },
    { name: "Inventory", text: "Every car on the site. Add a car with its photos and price, change its details, or take it off the site." },
    { name: "Checks", text: "Open a car in Inventory and tap “Start the inspection”." },
    { name: "Reservations and Sourcing Desk", text: "Buyers who paid to hold a car, and buyers who asked us to find one." },
    {
      name: "On your phone",
      text:
        `Open ${host}/admin in Chrome (Android) or Safari (iPhone) and add it to your home screen.` +
        (m.alerts ? " Then open Enquiries and tap “Turn on alerts”, so a new enquiry reaches your phone at once." : ""),
    },
  ];
}

const FOOT = "Sabicars will never ask for your password. Do not share it with anyone.";

/** HTML pieces of the template. */
const p = (s: string, extra = "") => `<tr><td style="padding:8px 0 0;font-size:16px;line-height:1.6;color:#CFD2CC${extra}">${s}</td></tr>`;
const heading = (s: string) => `<tr><td style="padding:28px 0 0;font-size:12px;letter-spacing:3px;color:#8DC74D">${esc(s.toUpperCase())}</td></tr>`;
const small = (s: string) => `<tr><td style="padding:12px 0 0;font-size:13px;line-height:1.6;color:#9FA59E">${esc(s)}</td></tr>`;
const button = (url: string) =>
  `<tr><td style="padding:20px 0 0"><a href="${esc(url)}" style="display:inline-block;background:#F7801E;color:#090E0A;padding:16px 28px;border-radius:999px;font-size:15px;font-weight:bold;text-decoration:none">Set your password</a></td></tr>`;

function shell(m: StaffWelcome, headline: string, rows: string): string {
  // The viewport line lets a phone's mail app (Apple Mail, for one) lay it out at the phone's width instead of a desktop's.
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#090E0A;font-family:Helvetica,Arial,sans-serif;color:#F2F2EC">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#090E0A"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td style="padding:0 0 28px"><img src="${esc(m.siteUrl)}/brand/logo-email.png" width="220" height="45" alt="Sabicars" style="display:block;border:0"><div style="padding-top:14px;font-size:12px;letter-spacing:3px;color:#8DC74D">${esc(TEAM[m.role].toUpperCase())}</div></td></tr>
<tr><td style="font-size:16px;line-height:1.6;color:#CFD2CC">Hello ${esc(m.firstName)},</td></tr>
<tr><td style="padding:12px 0 0;font-weight:bold;letter-spacing:-0.4px;font-size:26px;line-height:1.2;color:#F2F2EC">${esc(headline)}</td></tr>
${rows}
<tr><td style="padding:24px 0 0;font-size:13px;line-height:1.6;color:#9FA59E">${esc(site.legalName)} · CAC RC ${esc(site.rcNumber)}</td></tr>
</table></td></tr></table></body></html>`;
}

export function staffWelcomeEmail(m: StaffWelcome) {
  const subject = `Welcome to the Sabicars team, ${m.firstName}`;
  const headline = "Congratulations on your new role at Sabicars";
  const intro = `You are now part of the Sabicars ${m.role === "sales" ? "sales team" : "team"}, with your own login to the staff app on ${hostOf(m.siteUrl)}.`;
  const first = "First, choose your own password. Only you will know it.";
  const note = linkNote(m);
  const foot = ["Every change in the staff app is recorded with your name.", FOOT];
  const steps = tour(m);

  const text = [
    `Hello ${m.firstName},`,
    ``,
    headline,
    ``,
    intro,
    ``,
    `Your work:`,
    ...m.duties.map((d) => `- ${d}`),
    ``,
    first,
    `Set your password: ${m.link}`,
    note,
    ``,
    `How the staff app works:`,
    ...steps.map((s, i) => `${i + 1}. ${s.name}: ${s.text}`),
    ``,
    ...foot,
    ``,
    `Welcome to the team.`,
    `${site.legalName} · CAC RC ${site.rcNumber}`,
  ].join("\n");

  // A bullet in its own cell, so a duty that runs onto a second line stays clear of it.
  const duties = m.duties
    .map(
      (d) =>
        `<tr><td style="padding:8px 0 0"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td valign="top" style="padding-right:10px;font-size:16px;line-height:1.6;color:#8DC74D">&bull;</td><td style="font-size:16px;line-height:1.6;color:#CFD2CC">${esc(d)}</td></tr></table></td></tr>`,
    )
    .join("\n");
  const tourRows = steps.map((s, i) => p(`<strong style="color:#F2F2EC">${i + 1}. ${esc(s.name)}.</strong> ${esc(s.text)}`)).join("\n");
  const rows = [
    p(esc(intro)),
    heading("Your work"),
    duties,
    p(esc(first), ";padding-top:24px"),
    button(m.link),
    small(note),
    heading("How the staff app works"),
    tourRows,
    `<tr><td style="padding:16px 0 0"></td></tr>`,
    ...foot.map(small),
    p("Welcome to the team.", ";padding-top:20px"),
  ].join("\n");

  return { to: m.to, subject, html: shell(m, headline, rows), text, replyTo: site.email };
}

/** The reminder: the same button, for someone who has not chosen a password by the time it is due. */
export function staffReminderEmail(m: StaffWelcome) {
  const subject = `Reminder: set your Sabicars staff password, ${m.firstName}`;
  const headline = "Your staff login is waiting";
  const line = "You have not set your password yet. It takes one minute: tap the button, type a password twice, and the staff app opens.";
  const note = linkNote(m);
  const text = [
    `Hello ${m.firstName},`,
    ``,
    headline,
    ``,
    line,
    ``,
    `Set your password: ${m.link}`,
    note,
    ``,
    FOOT,
    ``,
    `${site.legalName} · CAC RC ${site.rcNumber}`,
  ].join("\n");
  const rows = [p(esc(line)), button(m.link), small(note), `<tr><td style="padding:16px 0 0"></td></tr>`, small(FOOT)].join("\n");
  return { to: m.to, subject, html: shell(m, headline, rows), text, replyTo: site.email };
}
