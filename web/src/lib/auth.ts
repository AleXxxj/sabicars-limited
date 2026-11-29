import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { staff } from "@/db/schema";
import { SUPABASE_CALL_MS, timed, withDeadline } from "@/lib/deadline";
import { createClient } from "./supabase/server";
import { authConfigured } from "./supabase/config";

export interface StaffMember {
  id: string;
  dealerId: string;
  email: string;
  fullName: string | null;
  role: "owner" | "manager" | "sales";
}

/**
 * The authorisation boundary. Called by every admin page and every server
 * action — never left to the proxy alone.
 *
 * Two separate checks: Supabase must recognise the session, AND the person
 * must have an active row in `staff`. Signing up for a Supabase account does
 * not make anyone staff; only an existing owner can grant that.
 */
// Shared within one request: the admin frame and the page it holds both ask, and each ask was a round trip
// to Supabase. cache() answers the second from the first.
export const requireStaff = cache(async (): Promise<StaffMember> => {
  // Anything behind this check is per-request by definition. Without this, a
  // build with sign-in unconfigured redirects before reading a cookie, and
  // Next.js freezes the page as a static redirect.
  await connection();
  if (!authConfigured()) redirect("/admin/login");

  const supabase = await createClient();
  const {
    data: { user },
  } = await timed("auth-getUser", withDeadline(supabase.auth.getUser(), SUPABASE_CALL_MS + 2000, "The sign-in service"));
  if (!user) redirect("/admin/login");

  const [record] = await timed("auth-staff-row", withDeadline(db.select().from(staff).where(eq(staff.id, user.id)).limit(1), 12_000, "The database"));
  if (!record || !record.isActive) {
    // Authenticated but not authorised: end the session rather than leave
    // them half signed in. A paused member of staff is told so (the owner pauses on the Staff page).
    await supabase.auth.signOut();
    redirect(record ? "/admin/login?error=paused" : "/admin/login?error=not_staff");
  }

  return { id: record.id, dealerId: record.dealerId, email: record.email, fullName: record.fullName, role: record.role };
});

/**
 * Who may do what. Sales handle customers and cars; money and people are for
 * managers and the owner — not because sales are untrusted, but because a
 * screen you cannot act on is noise, and money screens invite accidents.
 */
export const can = {
  /** Every role: listing and updating cars is the core of the job. */
  editInventory: () => true,
  /**
   * Every role: the people who upload a car also price it, and whoever checks the listings can correct a wrong one
   * (Alex, 29 November 2026). Each change is kept in the car's history with the person's name.
   */
  priceCars: (s: StaffMember) => s.role === "owner" || s.role === "manager" || s.role === "sales",
  /** What a car sold for: it decides a partner's commission, so it is money. */
  recordSalePrice: (s: StaffMember) => s.role === "owner" || s.role === "manager",
  /** Refunding or cancelling a paid reservation: money. */
  handleDeposits: (s: StaffMember) => s.role === "owner" || s.role === "manager",
  seeMoney: (s: StaffMember) => s.role === "owner" || s.role === "manager",
  manageStaff: (s: StaffMember) => s.role === "owner",
  /** Anyone can record an inspection; putting the seal on it in public is a manager's call. */
  publishInspection: (s: StaffMember) => s.role === "owner" || s.role === "manager",
  /** Paying partners, confirming their bank accounts and attributing sales: money, so managers and the owner. */
  payPartners: (s: StaffMember) => s.role === "owner" || s.role === "manager",
  /** The words of a buyer's chat: the owner and managers. Sales see the summary and the buyer's details, which is what a call needs. */
  readTranscripts: (s: StaffMember) => s.role === "owner" || s.role === "manager",
};
