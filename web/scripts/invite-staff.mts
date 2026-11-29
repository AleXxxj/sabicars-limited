/**
 * Invites staff: a login without a password, their row in `staff`, and a welcome email whose button lets each
 * person choose their own password at /admin/set-password. Nobody else ever sees, types or sends it.
 *
 * The people come from a JSON file kept out of git, because names and emails do not belong in a public repository
 * (.data/ is ignored):
 *
 *   [{ "email": "…", "name": "First name", "role": "sales", "duties": ["…", "…"], "alerts": true }]
 *
 * role is owner | manager | sales (default sales); alerts is whether new enquiries alert them (default true).
 *
 * Without --send it changes nothing: it reads who is already staff, and writes each email, with a stand-in link, to
 * .data/invites/ to read first. With --send, for each person: a one-time link from Supabase (an invitation, or a
 * reset link when the login already exists), their staff row, and the email, written to the outbox in one
 * transaction. The minute job (/api/cron/outbox) sends it, at once or at the time given.
 *
 *   node --env-file=.env.local --env-file=.env.live --import tsx scripts/invite-staff.mts .data/staff-invites.json
 *   node --env-file=.env.local --env-file=.env.live --import tsx scripts/invite-staff.mts .data/staff-invites.json --send
 *
 *   --at <Lagos time>         send the welcome then, e.g. 2026-11-29T08:00 (default: at once)
 *   --remind-at <Lagos time>  also queue a reminder for then; choosing a password before it takes it back out
 *   --link-hours <n>          how long Supabase keeps a link (Authentication → Email OTP Expiration; default 1).
 *                             The email states the time it ends, and --at / --remind-at must fall well inside it.
 *   --only <email>            one person from the file: a new link for someone whose link ran out
 *   --contact <name>          who the email says to ask for a new link (default: "your manager")
 *   --site <url>              where the links point (default https://sabicars.com)
 *   --status                  who has chosen a password, and where each email stands; changes nothing
 *
 * .env.local gives the Supabase service key; .env.live, the production database. Without .env.live the staff rows
 * and emails go to whichever database .env.local names, which is the local one: right for a rehearsal, never for a
 * real invitation, so the database's address is printed first.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import postgres from "postgres";
import { site } from "../src/lib/site";
import { staffReminderEmail, staffWelcomeEmail, type StaffWelcome } from "../src/lib/staff-welcome";

type Role = StaffWelcome["role"];
interface Person {
  email: string;
  name: string;
  role: Role;
  duties: string[];
  alerts: boolean;
}

const VALUED = ["--only", "--contact", "--site", "--at", "--remind-at", "--link-hours"];
const args = process.argv.slice(2);
const flag = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const send = args.includes("--send");
const statusOnly = args.includes("--status");
const only = flag("--only")?.trim().toLowerCase();
const contact = flag("--contact");
const siteUrl = (flag("--site") ?? `https://${site.domain}`).replace(/\/+$/, "");
const linkHours = Number(flag("--link-hours") ?? 1);
const file = args.find((a, i) => !a.startsWith("--") && !VALUED.includes(args[i - 1] ?? ""));

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

/** "2026-11-29T08:00" read as Lagos time (UTC+1 all year, no summer time). */
function lagos(value: string | undefined, what: string): Date | undefined {
  if (value === undefined) return undefined;
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!m) fail(`${what} must look like 2026-11-29T08:00 (Lagos time).`);
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4] - 1, +m[5]));
}
const lagosText = (d: Date) => d.toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" });

if (!file) fail("Name the people file: scripts/invite-staff.mts .data/staff-invites.json [--send]");
if (!/^https:\/\/|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(siteUrl)) fail(`--site must be an https address (got ${siteUrl}).`);
if (!Number.isFinite(linkHours) || linkHours <= 0 || linkHours > 24) fail("--link-hours must be between 1 and 24 (Supabase allows up to a day).");

const now = new Date();
const sendAt = lagos(flag("--at"), "--at") ?? now;
const remindAt = lagos(flag("--remind-at"), "--remind-at");
// The links are made now, so they end linkHours from now. Ten minutes are kept back for clocks and the minute job.
const linkEnds = new Date(now.getTime() + linkHours * 3_600_000);
const linkUntil = new Date(linkEnds.getTime() - 10 * 60_000);
if (sendAt.getTime() < now.getTime() - 60_000) fail("--at is in the past.");
if (sendAt >= new Date(linkUntil.getTime() - 30 * 60_000))
  fail(`A link made now ends ${lagosText(linkEnds)}: the welcome at ${lagosText(sendAt)} would leave too little of it. Raise --link-hours (and the Supabase setting) or send later.`);
if (remindAt && (remindAt <= sendAt || remindAt >= new Date(linkUntil.getTime() - 30 * 60_000)))
  fail(`--remind-at must come after --at and well before the link ends (${lagosText(linkEnds)}).`);

function readPeople(path: string): Person[] {
  const raw: unknown = JSON.parse(readFileSync(path, "utf8"));
  if (!Array.isArray(raw) || raw.length === 0) fail(`${path} must hold a list of people.`);
  return raw.map((r, i) => {
    const p = r as Record<string, unknown>;
    const email = String(p.email ?? "").trim().toLowerCase();
    const name = String(p.name ?? "").trim();
    const role = String(p.role ?? "sales").trim() as Role;
    const duties = Array.isArray(p.duties) ? p.duties.map((d) => String(d).trim()).filter(Boolean) : [];
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(`Person ${i + 1}: "${email}" is not an email address.`);
    if (!name) fail(`Person ${i + 1}: give a name.`);
    if (!["owner", "manager", "sales"].includes(role)) fail(`Person ${i + 1}: role must be owner, manager or sales.`);
    if (!duties.length) fail(`Person ${i + 1}: list their work in "duties".`);
    return { email, name, role, duties, alerts: p.alerts === undefined ? true : p.alerts === true };
  });
}

const everyone = readPeople(file);
const people = only ? everyone.filter((p) => p.email === only) : everyone;
if (!people.length) fail(`Nobody in ${file} has the email ${only}.`);

const dbUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!dbUrl) fail("No database: set DIRECT_URL or DATABASE_URL (.env.live for production).");
const where = new URL(dbUrl);
// The pooler's transaction port drops what a session needs; this project only ever writes through 5432.
if (where.port === "6543") fail("That is the pooler's port 6543. Use the direct address on 5432 (DIRECT_URL).");
const local = where.hostname === "127.0.0.1" || where.hostname === "localhost";
console.log(`Database: ${where.hostname}:${where.port || 5432}${local ? " (local)" : " (PRODUCTION)"}`);
if (!statusOnly) {
  console.log(`Links point to: ${siteUrl}/admin/set-password, and work until ${lagosText(linkEnds)} (Lagos)`);
  console.log(`Welcome: ${sendAt === now ? "at once" : lagosText(sendAt)}${remindAt ? ` · reminder, if no password by then: ${lagosText(remindAt)}` : ""}`);
  console.log(send ? "Sending.\n" : "Preview only: nothing is written or sent. Add --send to send.\n");
}

const sql = postgres(dbUrl, { max: 1 });
const firstName = (name: string) => name.split(/\s+/)[0]!;
const hash16 = (s: string) => createHash("sha256").update(s).digest("hex").slice(0, 16);

try {
  const [dealer] = await sql<{ id: string }[]>`SELECT id FROM dealers WHERE slug = 'sabicars'`;
  if (!dealer) throw new Error("No Sabicars dealer row in this database.");

  if (statusOnly) {
    for (const p of people) {
      const [row] = await sql<{ id: string; role: string; is_active: boolean; receives_alerts: boolean }[]>`
        SELECT id, role, is_active, receives_alerts FROM staff WHERE lower(email) = ${p.email}`;
      if (!row) {
        console.log(`${p.email}: not invited`);
        continue;
      }
      const [set] = await sql<{ at: Date }[]>`
        SELECT at FROM audit_log WHERE entity = 'staff' AND entity_id = ${row.id} AND action = 'password_set' ORDER BY at DESC LIMIT 1`;
      const mails = await sql<{ dedupe_key: string; status: string; next_attempt_at: Date; sent_at: Date | null; last_error: string | null }[]>`
        SELECT dedupe_key, status, next_attempt_at, sent_at, last_error FROM email_outbox
        WHERE dedupe_key LIKE ${`staff-invite:${row.id}:%`} OR dedupe_key LIKE ${`staff-reminder:${row.id}:%`}
        ORDER BY created_at`;
      const mailText = mails
        .map((m) => {
          const kind = m.dedupe_key.startsWith("staff-reminder:") ? "reminder" : "welcome";
          const when = m.status === "sent" && m.sent_at ? `sent ${lagosText(m.sent_at)}` : `${m.status}, due ${lagosText(m.next_attempt_at)}`;
          return `${kind} ${when}${m.last_error ? ` (${m.last_error.slice(0, 80)})` : ""}`;
        })
        .join(" · ");
      console.log(
        `${p.email}: ${row.role}${row.is_active ? "" : " (switched off)"} · alerts ${row.receives_alerts ? "on" : "off"}` +
          ` · password ${set ? `set ${lagosText(set.at)}` : "NOT set"} · ${mailText || "no emails"}`,
      );
    }
  } else if (!send) {
    mkdirSync(".data/invites", { recursive: true });
    for (const p of people) {
      const [row] = await sql<{ role: string; is_active: boolean }[]>`SELECT role, is_active FROM staff WHERE lower(email) = ${p.email}`;
      const details: StaffWelcome = {
        to: p.email,
        firstName: firstName(p.name),
        role: p.role,
        duties: p.duties,
        link: `${siteUrl}/admin/set-password?token_hash=PREVIEW&type=invite`,
        linkUntil: linkHours > 1 ? linkUntil : undefined,
        siteUrl,
        contact,
        alerts: p.alerts,
      };
      const base = `.data/invites/${firstName(p.name).toLowerCase()}`;
      const welcome = staffWelcomeEmail(details);
      writeFileSync(`${base}.html`, welcome.html);
      writeFileSync(`${base}.txt`, `To: ${welcome.to}\nSubject: ${welcome.subject}\n\n${welcome.text}\n`);
      if (remindAt) {
        const reminder = staffReminderEmail(details);
        writeFileSync(`${base}-reminder.html`, reminder.html);
        writeFileSync(`${base}-reminder.txt`, `To: ${reminder.to}\nSubject: ${reminder.subject}\n\n${reminder.text}\n`);
      }
      console.log(
        `${p.email}: ${row ? `already staff (${row.role}${row.is_active ? "" : ", switched off"})` : "new"} · would be ${p.role}` +
          ` · alerts ${p.alerts ? "on" : "off"} · email written to ${base}.html${remindAt ? ` and ${base}-reminder.html` : ""}`,
      );
    }
  } else {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.");
    const supabase = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });

    for (const p of people) {
      // A first invitation creates the login. Once it exists (they were invited before, or set a password), only a
      // reset link can be made for it; the page treats the two alike.
      let link = await supabase.auth.admin.generateLink({ type: "invite", email: p.email });
      let kind: "invite" | "new link" = "invite";
      if (link.error && (link.error.code === "email_exists" || /already/i.test(link.error.message))) {
        link = await supabase.auth.admin.generateLink({ type: "recovery", email: p.email });
        kind = "new link";
      }
      if (link.error) throw new Error(`${p.email}: Supabase refused the link: ${link.error.message}`);
      const { user, properties } = link.data;
      if (!user?.id || !properties?.hashed_token) throw new Error(`${p.email}: Supabase answered without a link.`);
      const type = properties.verification_type === "recovery" ? "recovery" : "invite";
      const details: StaffWelcome = {
        to: p.email,
        firstName: firstName(p.name),
        role: p.role,
        duties: p.duties,
        link: `${siteUrl}/admin/set-password?token_hash=${encodeURIComponent(properties.hashed_token)}&type=${type}`,
        linkUntil: linkHours > 1 ? linkUntil : undefined,
        siteUrl,
        contact,
        alerts: p.alerts,
      };
      const welcome = staffWelcomeEmail(details);
      const reminder = remindAt ? staffReminderEmail(details) : null;
      // The same link is never mailed twice, if the script is run again by mistake. The reminder's key is the one
      // lib/staff-invites.ts looks for when the password is chosen.
      const tokenKey = hash16(properties.hashed_token);

      await sql.begin(async (tx) => {
        await tx`
          INSERT INTO staff (id, dealer_id, email, full_name, role, is_active, receives_alerts)
          VALUES (${user.id}, ${dealer.id}, ${p.email}, ${p.name}, ${p.role}, true, ${p.alerts})
          ON CONFLICT (id) DO UPDATE SET
            email = EXCLUDED.email, full_name = EXCLUDED.full_name, role = EXCLUDED.role,
            is_active = true, receives_alerts = EXCLUDED.receives_alerts`;
        // A new link replaces any reminder still waiting with the old one.
        await tx`DELETE FROM email_outbox WHERE dedupe_key LIKE ${`staff-reminder:${user.id}:%`} AND status = 'pending'`;
        await tx`
          INSERT INTO email_outbox (to_address, subject, html, text_body, reply_to, dedupe_key, next_attempt_at)
          VALUES (${welcome.to}, ${welcome.subject}, ${welcome.html}, ${welcome.text}, ${welcome.replyTo},
                  ${`staff-invite:${user.id}:${tokenKey}`}, ${sendAt})
          ON CONFLICT DO NOTHING`;
        if (reminder && remindAt) {
          await tx`
            INSERT INTO email_outbox (to_address, subject, html, text_body, reply_to, dedupe_key, next_attempt_at)
            VALUES (${reminder.to}, ${reminder.subject}, ${reminder.html}, ${reminder.text}, ${reminder.replyTo},
                    ${`staff-reminder:${user.id}:${tokenKey}`}, ${remindAt})
            ON CONFLICT DO NOTHING`;
        }
        await tx`
          INSERT INTO audit_log (dealer_id, actor_id, actor_email, entity, entity_id, action, diff)
          VALUES (${dealer.id}, null, 'scripts/invite-staff', 'staff', ${user.id}, ${kind === "invite" ? "invite" : "new_link"},
                  ${sql.json({ role: p.role, alerts: p.alerts, sendAt: sendAt.toISOString(), remindAt: remindAt?.toISOString() ?? null })})`;
      });
      console.log(
        `${p.email}: ${kind} · ${p.role} · alerts ${p.alerts ? "on" : "off"} · welcome ${sendAt === now ? "now" : lagosText(sendAt)}` +
          `${remindAt ? ` · reminder ${lagosText(remindAt)} unless the password is set first` : ""}`,
      );
    }
    console.log("\nThe minute job sends each email when it is due. `--status` shows who has chosen a password.");
  }
} catch (e) {
  console.error("Failed:", e instanceof Error ? e.message : e);
  process.exitCode = 1;
} finally {
  await sql.end();
}
