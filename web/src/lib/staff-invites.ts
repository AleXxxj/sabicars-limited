import "server-only";
import { and, eq, like } from "drizzle-orm";
import { db } from "@/db";
import { auditLog, emailOutbox, staff } from "@/db/schema";

/**
 * The outbox key of a reminder scripts/invite-staff.mts queues for later: "set your password", sent only if the
 * person has not done it by then. The script writes it; choosing a password removes it.
 */
export const reminderKeyPrefix = (staffId: string) => `staff-reminder:${staffId}:`;

/**
 * A member of staff has chosen their password: it goes on record (who has and who has not, for whoever invited
 * them), and any reminder still waiting to be sent is taken out of the outbox, so nobody is reminded of something
 * they have done. Never throws: the password is already saved, and the person must land in the admin either way.
 */
export async function passwordChosen(staffId: string): Promise<void> {
  try {
    const [member] = await db.select({ dealerId: staff.dealerId, email: staff.email }).from(staff).where(eq(staff.id, staffId)).limit(1);
    if (!member) return;
    // Only a reminder not yet picked up; one already being sent goes, which at worst is one email too many.
    await db.delete(emailOutbox).where(and(like(emailOutbox.dedupeKey, `${reminderKeyPrefix(staffId)}%`), eq(emailOutbox.status, "pending")));
    await db.insert(auditLog).values({
      dealerId: member.dealerId,
      actorId: staffId,
      actorEmail: member.email,
      entity: "staff",
      entityId: staffId,
      action: "password_set",
    });
  } catch (e) {
    console.error("[set-password] could not record the new password or cancel the reminder", e);
  }
}
