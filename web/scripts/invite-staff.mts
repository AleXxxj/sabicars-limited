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
 * transaction. The minute job (/api/cron/outbox) sends it. The link works once, for about an hour (the Supabase
 * project's email link expiry), so send when the person can open it.
 *
 *   node --env-file=.env.local --env-file=.env.live --import tsx scripts/invite-staff.mts .data/staff-invites.json
 *   node --env-file=.env.local --env-file=.env.live --import tsx scripts/invite-staff.mts .data/staff-invites.json --send
 *
 *   --only <email>    one person from the file: a new link for someone whose link ran out
 *   --contact <name>  who the email says to ask for a new link (default: "your manager")
 *   --site <url>      where the links point (default https://sabicars.com)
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
import { staffWelcomeEmail, type StaffWelcome } from "../src/lib/staff-welcome";

type Role = StaffWelcome["role"];
interface Person {
  email: string;
  name: string;
  role: Role;
  duties: string[];
  alerts: boolean;
}

const args = process.argv.slice(2);
const flag = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const send = args.includes("--send");
const only = flag("--only")?.trim().toLowerCase();
const contact = flag("--contact");
const siteUrl = (flag("--site") ?? `https://${site.domain}`).replace(/\/+$/, "");
const file = args.find((a, i) => !a.startsWith("--") && !["--only", "--contact", "--site"].includes(args[i - 1] ?? ""));

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

if (!file) fail("Name the people file: scripts/invite-staff.mts .data/staff-invites.json [--send]");
if (!/^https:\/\/|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(siteUrl)) fail(`--site must be an https address (got ${siteUrl}).`);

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
console.log(`Links point to: ${siteUrl}/admin/set-password`);
console.log(send ? "Sending.\n" : "Preview only: nothing is written or sent. Add --send to send.\n");

const sql = postgres(dbUrl, { max: 1 });
const firstName = (name: string) => name.split(/\s+/)[0]!;
const lagosTime = (d: Date) => d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" });

try {
  const [dealer] = await sql<{ id: string }[]>`SELECT id FROM dealers WHERE slug = 'sabicars'`;
  if (!dealer) throw new Error("No Sabicars dealer row in this database.");

  if (!send) {
    mkdirSync(".data/invites", { recursive: true });
    for (const p of people) {
      const [row] = await sql<{ role: string; is_active: boolean }[]>`SELECT role, is_active FROM staff WHERE lower(email) = ${p.email}`;
      const mail = staffWelcomeEmail({
        to: p.email,
        firstName: firstName(p.name),
        role: p.role,
        duties: p.duties,
        link: `${siteUrl}/admin/set-password?token_hash=PREVIEW&type=invite`,
        siteUrl,
        contact,
        alerts: p.alerts,
      });
      const base = `.data/invites/${firstName(p.name).toLowerCase()}`;
      writeFileSync(`${base}.html`, mail.html);
      writeFileSync(`${base}.txt`, `To: ${mail.to}\nSubject: ${mail.subject}\n\n${mail.text}\n`);
      console.log(
        `${p.email}: ${row ? `already staff (${row.role}${row.is_active ? "" : ", switched off"})` : "new"} · would be ${p.role}` +
          ` · alerts ${p.alerts ? "on" : "off"} · email written to ${base}.html`,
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
      const made = new Date();
      const type = properties.verification_type === "recovery" ? "recovery" : "invite";
      const setLink = `${siteUrl}/admin/set-password?token_hash=${encodeURIComponent(properties.hashed_token)}&type=${type}`;
      const mail = staffWelcomeEmail({
        to: p.email,
        firstName: firstName(p.name),
        role: p.role,
        duties: p.duties,
        link: setLink,
        siteUrl,
        contact,
        alerts: p.alerts,
      });
      // The same link is never mailed twice, if the script is run again by mistake.
      const dedupe = `staff-invite:${user.id}:${createHash("sha256").update(properties.hashed_token).digest("hex").slice(0, 16)}`;

      await sql.begin(async (tx) => {
        await tx`
          INSERT INTO staff (id, dealer_id, email, full_name, role, is_active, receives_alerts)
          VALUES (${user.id}, ${dealer.id}, ${p.email}, ${p.name}, ${p.role}, true, ${p.alerts})
          ON CONFLICT (id) DO UPDATE SET
            email = EXCLUDED.email, full_name = EXCLUDED.full_name, role = EXCLUDED.role,
            is_active = true, receives_alerts = EXCLUDED.receives_alerts`;
        await tx`
          INSERT INTO email_outbox (to_address, subject, html, text_body, reply_to, dedupe_key)
          VALUES (${mail.to}, ${mail.subject}, ${mail.html}, ${mail.text}, ${mail.replyTo}, ${dedupe})
          ON CONFLICT DO NOTHING`;
        await tx`
          INSERT INTO audit_log (dealer_id, actor_id, actor_email, entity, entity_id, action, diff)
          VALUES (${dealer.id}, null, 'scripts/invite-staff', 'staff', ${user.id}, ${kind === "invite" ? "invite" : "new_link"},
                  ${sql.json({ role: p.role, alerts: p.alerts })})`;
      });
      console.log(
        `${p.email}: ${kind} queued · ${p.role} · alerts ${p.alerts ? "on" : "off"}` +
          ` · the link works until about ${lagosTime(new Date(made.getTime() + 60 * 60 * 1000))} Lagos time`,
      );
    }
    console.log("\nThe minute job sends the emails. Each person taps “Set your password” and lands in the admin.");
  }
} catch (e) {
  console.error("Failed:", e instanceof Error ? e.message : e);
  process.exitCode = 1;
} finally {
  await sql.end();
}
