"use server";

import { revalidatePath } from "next/cache";
import { and, eq, ne } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { staff } from "@/db/schema";
import { audit } from "@/lib/audit";
import { can, requireStaff } from "@/lib/auth";

export interface StaffChangeResult {
  ok: boolean;
  error?: string;
}

const change = z.discriminatedUnion("change", [
  z.object({ change: z.literal("role"), id: z.uuid(), role: z.enum(["owner", "manager", "sales"]) }),
  z.object({ change: z.literal("access"), id: z.uuid(), active: z.enum(["true", "false"]) }),
  z.object({ change: z.literal("alerts"), id: z.uuid(), on: z.enum(["true", "false"]) }),
]);

/**
 * The owner's three levers on a member of staff: their role, their access (paused people are signed out on their
 * next tap: requireStaff checks is_active on every page and action), and whether new enquiries alert them.
 *
 * Two rules keep the admin from locking itself out: nobody changes or pauses themselves, and there is always at least
 * one active owner. Every change goes in the audit log with the owner's name.
 */
export async function changeStaff(_prev: StaffChangeResult | null, formData: FormData): Promise<StaffChangeResult> {
  const me = await requireStaff();
  if (!can.manageStaff(me)) return { ok: false, error: "Only the owner can change staff." };
  const parsed = change.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { ok: false, error: "That change could not be read. Reload the page and try again." };
  const c = parsed.data;

  const [person] = await db.select().from(staff).where(and(eq(staff.id, c.id), eq(staff.dealerId, me.dealerId))).limit(1);
  if (!person) return { ok: false, error: "That person is no longer on the staff list." };
  const self = person.id === me.id;
  const otherActiveOwners = async () =>
    (await db.select({ id: staff.id }).from(staff).where(and(eq(staff.dealerId, me.dealerId), eq(staff.role, "owner"), eq(staff.isActive, true), ne(staff.id, person.id)))).length;

  if (c.change === "role") {
    if (c.role === person.role) return { ok: true };
    if (self) return { ok: false, error: "You cannot change your own role." };
    if (person.role === "owner" && person.isActive && (await otherActiveOwners()) === 0) return { ok: false, error: "Sabicars needs at least one owner." };
    await db.update(staff).set({ role: c.role }).where(eq(staff.id, person.id));
    await audit(me, "staff", person.id, "role_change", { role: [person.role, c.role] });
  } else if (c.change === "access") {
    const active = c.active === "true";
    if (active === person.isActive) return { ok: true };
    if (self) return { ok: false, error: "You cannot pause your own access." };
    if (!active && person.role === "owner" && (await otherActiveOwners()) === 0) return { ok: false, error: "Sabicars needs at least one owner who can sign in." };
    await db.update(staff).set({ isActive: active }).where(eq(staff.id, person.id));
    await audit(me, "staff", person.id, active ? "access_restored" : "access_paused", { isActive: [person.isActive, active] });
  } else {
    const on = c.on === "true";
    if (on === person.receivesAlerts) return { ok: true };
    await db.update(staff).set({ receivesAlerts: on }).where(eq(staff.id, person.id));
    await audit(me, "staff", person.id, "alerts", { receivesAlerts: [person.receivesAlerts, on] });
  }
  revalidatePath("/admin/staff");
  return { ok: true };
}
