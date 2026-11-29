import { site } from "./site";

/**
 * The email a new member of staff gets: congratulations, what their work is, a button to choose their own password,
 * and a short tour of the staff app. scripts/invite-staff.mts builds it and writes it to the outbox, which the
 * minute job sends. A plain function of what it is given (no database, nothing server-only), so the script can
 * show it before anything is sent.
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

/** The tour: one line per screen a new member of staff will use, in the order they meet them. */
function tour(m: StaffWelcome): { name: string; text: string }[] {
  const host = m.siteUrl.replace(/^https?:\/\//, "");
  return [
    { name: "Sign in", text: `Go to ${host}/admin/login and use this email address and your password.` },
    {
      name: "Enquiries",
      text: "Questions and requests from buyers. Open one, call or message the buyer, then set its status and add a note, so the team can see where it stands.",
    },
    { name: "Conversations", text: "Buyers chatting from a car's page. Reply there and the buyer sees it at once." },
    {
      name: "Inventory",
      text:
        "Every car on the site. Add a car with its photos, change its details, or take it off the site." +
        (m.role === "sales" ? " Prices are set by a manager." : ""),
    },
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

export function staffWelcomeEmail(m: StaffWelcome) {
  const contact = m.contact?.trim() || "your manager";
  const subject = `Welcome to the Sabicars team, ${m.firstName}`;
  const headline = "Congratulations on your new role at Sabicars";
  const intro = `You are now part of the Sabicars ${m.role === "sales" ? "sales team" : "team"}, with your own login to the staff app on ${m.siteUrl.replace(/^https?:\/\//, "")}.`;
  const first = "First, choose your own password. Only you will know it.";
  const linkNote = `The link works once, within one hour. If it has stopped working, ask ${contact} to send you a new one.`;
  const foot = ["Every change in the staff app is recorded with your name.", "Sabicars will never ask for your password. Do not share it with anyone."];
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
    linkNote,
    ``,
    `How the staff app works:`,
    ...steps.map((s, i) => `${i + 1}. ${s.name}: ${s.text}`),
    ``,
    ...foot,
    ``,
    `Welcome to the team.`,
    `${site.legalName} · CAC RC ${site.rcNumber}`,
  ].join("\n");

  const p = (s: string, extra = "") => `<tr><td style="padding:8px 0 0;font-size:16px;line-height:1.6;color:#CFD2CC${extra}">${s}</td></tr>`;
  const heading = (s: string) =>
    `<tr><td style="padding:28px 0 0;font-size:12px;letter-spacing:3px;color:#8DC74D">${esc(s.toUpperCase())}</td></tr>`;
  // A bullet in its own cell, so a duty that runs onto a second line stays clear of it.
  const duties = m.duties
    .map(
      (d) =>
        `<tr><td style="padding:8px 0 0"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td valign="top" style="padding-right:10px;font-size:16px;line-height:1.6;color:#8DC74D">&bull;</td><td style="font-size:16px;line-height:1.6;color:#CFD2CC">${esc(d)}</td></tr></table></td></tr>`,
    )
    .join("\n");
  const tourRows = steps
    .map((s, i) => p(`<strong style="color:#F2F2EC">${i + 1}. ${esc(s.name)}.</strong> ${esc(s.text)}`))
    .join("\n");
  const small = (s: string) => `<tr><td style="padding:12px 0 0;font-size:13px;line-height:1.6;color:#9FA59E">${esc(s)}</td></tr>`;

  // The viewport line lets a phone's mail app (Apple Mail, for one) lay it out at the phone's width instead of a desktop's.
  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#090E0A;font-family:Helvetica,Arial,sans-serif;color:#F2F2EC">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#090E0A"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td style="padding:0 0 28px"><img src="${esc(m.siteUrl)}/brand/logo-email.png" width="220" height="45" alt="Sabicars" style="display:block;border:0"><div style="padding-top:14px;font-size:12px;letter-spacing:3px;color:#8DC74D">${esc(TEAM[m.role].toUpperCase())}</div></td></tr>
<tr><td style="font-size:16px;line-height:1.6;color:#CFD2CC">Hello ${esc(m.firstName)},</td></tr>
<tr><td style="padding:12px 0 0;font-weight:bold;letter-spacing:-0.4px;font-size:26px;line-height:1.2;color:#F2F2EC">${esc(headline)}</td></tr>
${p(esc(intro))}
${heading("Your work")}
${duties}
${p(esc(first), ";padding-top:24px")}
<tr><td style="padding:20px 0 0"><a href="${esc(m.link)}" style="display:inline-block;background:#F7801E;color:#090E0A;padding:16px 28px;border-radius:999px;font-size:15px;font-weight:bold;text-decoration:none">Set your password</a></td></tr>
${small(linkNote)}
${heading("How the staff app works")}
${tourRows}
<tr><td style="padding:16px 0 0"></td></tr>
${foot.map(small).join("\n")}
${p("Welcome to the team.", ";padding-top:20px")}
<tr><td style="padding:24px 0 0;font-size:13px;line-height:1.6;color:#9FA59E">${esc(site.legalName)} · CAC RC ${esc(site.rcNumber)}</td></tr>
</table></td></tr></table></body></html>`;

  return { to: m.to, subject, html, text, replyTo: site.email };
}
