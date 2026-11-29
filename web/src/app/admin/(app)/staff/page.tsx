import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { auditLog, staff } from "@/db/schema";
import { can, requireStaff, type StaffMember } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/admin-nav";
import { StaffControls } from "@/components/admin/StaffControls";

export const metadata: Metadata = { title: "Staff · Admin", robots: { index: false, follow: false } };

const ORDER: Record<StaffMember["role"], number> = { owner: 0, manager: 1, sales: 2 };

/** What each role opens, in the words of `can` (lib/auth.ts) and the menu (lib/admin-nav.ts). */
const ROLE_CAN: { role: StaffMember["role"]; text: string }[] = [
  { role: "owner", text: "Everything, including this staff list and the weekly backup." },
  {
    role: "manager",
    text: "Everything but staff and backups: what a car sold for, refunds, partners and payouts, reviews, the blog, Answers, Audience, consignors and System status. Publishes inspection seals.",
  },
  {
    role: "sales",
    text: "Enquiries and chats, the cars and their prices, reservations, the Sourcing Desk and inspections. No money: not what a car sold for, refunds or payouts.",
  },
];

const day = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" });

/**
 * Who works in the admin and in which role. Owners and managers see it; only the owner's own role says "everything".
 * Where a person stands comes from the audit log: invited by email (scripts/invite-staff.mts), then a password chosen
 * at /admin/set-password. Logins made before invitations existed have neither, and are simply active.
 */
export default async function StaffPage() {
  const me = await requireStaff();
  if (!can.seeMoney(me)) redirect("/admin");
  const owner = can.manageStaff(me);

  const people = await db.select().from(staff).where(eq(staff.dealerId, me.dealerId));
  const events = people.length
    ? await db
        .select({ id: auditLog.entityId, action: auditLog.action, at: auditLog.at })
        .from(auditLog)
        .where(and(eq(auditLog.entity, "staff"), inArray(auditLog.action, ["invite", "new_link", "password_set"]), inArray(auditLog.entityId, people.map((p) => p.id))))
    : [];
  const last = (id: string, actions: string[]) =>
    events.filter((e) => e.id === id && actions.includes(e.action)).reduce<Date | null>((a, e) => (!a || e.at > a ? e.at : a), null);

  const rows = people
    .map((p) => {
      const invited = last(p.id, ["invite", "new_link"]);
      const chosen = last(p.id, ["password_set"]);
      const status = !p.isActive
        ? { text: "Access paused: cannot sign in", tone: "text-danger" }
        : invited && (!chosen || chosen < invited)
          ? { text: `Invited ${day(invited)}: has not chosen a password yet`, tone: "text-warning" }
          : { text: chosen ? `Active since ${day(chosen)}` : "Active", tone: "text-success" };
      return { ...p, status };
    })
    .sort((a, b) => ORDER[a.role] - ORDER[b.role] || (a.fullName ?? a.email).localeCompare(b.fullName ?? b.email));

  return (
    <>
      <p className="eyebrow">Team</p>
      <h1 className="mt-2 text-display-3">Staff</h1>
      <p className="mt-3 max-w-2xl text-text-secondary">
        You are signed in as <strong className="text-text-primary">{me.fullName ?? me.email}</strong>, {ROLE_LABEL[me.role]}.
      </p>

      <ul className="mt-8 divide-y divide-border-subtle border-y border-border-subtle">
        {rows.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4">
            <div className="min-w-0">
              <p className="font-medium">
                {p.fullName ?? p.email}
                {p.id === me.id && <span className="ml-2 text-sm text-text-muted">(you)</span>}
              </p>
              <p className="truncate text-sm text-text-muted">{p.email}</p>
              <p className={`mt-1 text-sm ${p.status.tone}`}>{p.status.text}</p>
              {owner && (
                <StaffControls id={p.id} name={p.fullName ?? p.email} role={p.role} active={p.isActive} alerts={p.receivesAlerts} self={p.id === me.id} />
              )}
            </div>
            <div className="flex items-center gap-3 text-sm">
              <span className="text-text-muted">{p.receivesAlerts ? "Enquiry alerts on" : "Enquiry alerts off"}</span>
              <span className="rounded-full border border-border-strong px-3 py-1 font-semibold text-text-primary">{ROLE_LABEL[p.role]}</span>
            </div>
          </li>
        ))}
      </ul>

      <section className="mt-12 max-w-3xl border-t border-border-subtle pt-8">
        <h2 className="eyebrow">What each role can do</h2>
        <dl className="mt-6 grid gap-5">
          {ROLE_CAN.map((r) => (
            <div key={r.role} className="grid gap-1 sm:grid-cols-[8rem_1fr] sm:gap-6">
              <dt className="font-semibold">{ROLE_LABEL[r.role]}</dt>
              <dd className="text-text-secondary">{r.text}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 text-sm text-text-muted">
          {owner
            ? "Pausing someone signs them out at once; restoring them lets them sign in again with the same password. Nobody can pause or change their own role, and there is always at least one owner. Every change is recorded with your name."
            : "Only the owner can change roles, pause access or turn alerts on and off."}{" "}
          New staff are invited by email and choose their own password; nobody else ever knows it.
        </p>
      </section>
    </>
  );
}
