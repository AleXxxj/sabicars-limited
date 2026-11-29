"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { withinLimit } from "@/lib/rate-limit";
import { passwordChosen } from "@/lib/staff-invites";
import { passwordProblem } from "@/lib/staff-password";
import { createClient } from "@/lib/supabase/server";
import { authConfigured } from "@/lib/supabase/config";

export interface SetPasswordState {
  error?: string;
  /** The link cannot be used (expired, used, or cut short): the form is not shown again, only how to get a new one. */
  dead?: boolean;
  /**
   * The link was accepted and the person is signed in; only saving the password failed (one too easy to guess, say).
   * The link works once, so the next try uses the session the link opened instead.
   */
  verified?: boolean;
}

/** The two kinds of link scripts/invite-staff.mts mails: a first invitation, or a new link for an existing login. */
const LINK_TYPES = ["invite", "recovery"] as const;
type LinkType = (typeof LINK_TYPES)[number];
const isLinkType = (t: string): t is LinkType => (LINK_TYPES as readonly string[]).includes(t);

const NOT_COMPLETE = "This link is not complete. Open it again from your welcome email.";
const EXPIRED = "This link has expired or has already been used. Ask your manager to send you a new one.";
const TOO_MANY = "Too many tries from this connection. Wait fifteen minutes, then try again.";

/**
 * A new member of staff chooses their own password, from the link in their welcome email.
 *
 * The link carries a one-time code from Supabase (scripts/invite-staff.mts asks for it with the service key, which the
 * site itself never holds). Nothing happens when the link is opened: email apps and virus scanners open links on their
 * own, and a code used up by one of them would leave the person locked out. Only pressing the button spends it:
 * the code signs the person in, and the password is saved on that session. Then the admin opens, where
 * requireStaff() still decides who gets in, by their row in `staff`.
 */
export async function setStaffPassword(prev: SetPasswordState | null, formData: FormData): Promise<SetPasswordState> {
  if (!authConfigured()) return { error: "Staff sign-in is not set up yet.", dead: true };
  const verified = prev?.verified === true;

  const password = String(formData.get("password") ?? "");
  const problem = passwordProblem(password, String(formData.get("again") ?? ""));
  if (problem) return { verified, error: problem };
  // The same ceiling as signing in: the code in a link cannot be guessed, but nobody gets to try.
  if (!(await withinLimit("signin"))) return { verified, error: TOO_MANY };

  const supabase = await createClient();
  if (!verified) {
    const tokenHash = String(formData.get("token_hash") ?? "").trim();
    const type = String(formData.get("type") ?? "");
    if (!tokenHash || !isLinkType(type)) return { error: NOT_COMPLETE, dead: true };
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (error) return { error: EXPIRED, dead: true };
  }

  const { data, error } = await supabase.auth.updateUser({ password });
  if (error) {
    // No session at all: the link's sign-in did not hold (or a second try came long after). Only a new link helps.
    if (error.name === "AuthSessionMissingError" || error.code === "session_not_found") return { error: EXPIRED, dead: true };
    const said =
      error.code === "weak_password"
        ? "That password is too easy to guess. Choose another one."
        : error.code === "same_password"
          ? "That is the password you had before. Choose a new one."
          : "Your password could not be saved just now. Try again in a minute.";
    return { verified: true, error: said };
  }

  // On record, and no "set your password" reminder for someone who has.
  if (data.user) await passwordChosen(data.user.id);
  revalidatePath("/admin", "layout");
  redirect("/admin");
}
