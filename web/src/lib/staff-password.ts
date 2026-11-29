/**
 * The rules for a staff password, shared by the form that shows them and the action that enforces them.
 *
 * Twelve characters, as scripts/create-staff.mjs has always asked: a staff login sees buyers' details and edits
 * live stock. Supabase keeps passwords with bcrypt, which reads at most 72 bytes, so it refuses a longer one; saying
 * so here gives a plain message instead of its error.
 */
export const PASSWORD_MIN = 12;
export const PASSWORD_MAX = 72;

/** What is wrong with the chosen password, in words for the person typing it; null when it will do. */
export function passwordProblem(password: string, again: string): string | null {
  if (password.length < PASSWORD_MIN) return `Use at least ${PASSWORD_MIN} characters.`;
  if (new TextEncoder().encode(password).length > PASSWORD_MAX) return `Use ${PASSWORD_MAX} characters or fewer.`;
  if (password !== again) return "The two passwords are not the same. Type them again.";
  return null;
}
