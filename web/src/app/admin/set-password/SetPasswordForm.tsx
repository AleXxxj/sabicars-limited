"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "@/components/IntentLink";
import { setStaffPassword } from "@/lib/actions/set-password";
import { PASSWORD_MAX, PASSWORD_MIN } from "@/lib/staff-password";
import { Button } from "@/components/ui/Button";

const field =
  "min-h-12 w-full border border-border-strong bg-surface-0 px-4 text-text-primary outline-none transition-colors focus:border-green-500";
const alert = "border-l-2 border-danger bg-surface-2 px-4 py-3 text-sm text-danger";

export function SetPasswordForm({ disabled }: { disabled: boolean }) {
  const search = useSearchParams();
  const tokenHash = search.get("token_hash") ?? "";
  const type = search.get("type") ?? "";
  const [state, action, pending] = useActionState(setStaffPassword, null);

  // A link that cannot work: say so, and where to go, instead of a form that can only fail.
  if (state?.dead || (!tokenHash && !state?.verified)) {
    return (
      <div className="grid gap-6">
        <p role="alert" className={alert}>
          {state?.error ?? "This link is not complete. Open it again from your welcome email."}
        </p>
        <p className="text-sm text-text-secondary">
          Already set your password?{" "}
          <Link href="/admin/login" className="font-semibold text-accent-text hover:text-text-primary">
            Sign in here
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="grid gap-6">
      <input type="hidden" name="token_hash" value={tokenHash} />
      <input type="hidden" name="type" value={type} />

      {state?.error && (
        <p role="alert" className={alert}>
          {state.error}
        </p>
      )}

      <label className="grid gap-2">
        <span className="eyebrow !text-text-secondary">New password</span>
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          required
          maxLength={PASSWORD_MAX}
          disabled={disabled}
          aria-describedby="password-rule"
          className={field}
        />
        <span id="password-rule" className="text-sm text-text-muted">
          At least {PASSWORD_MIN} characters. A short sentence you will remember works well.
        </span>
      </label>
      <label className="grid gap-2">
        <span className="eyebrow !text-text-secondary">Type it again</span>
        <input name="again" type="password" autoComplete="new-password" required maxLength={PASSWORD_MAX} disabled={disabled} className={field} />
      </label>

      <Button type="submit" disabled={pending || disabled} className="w-full">
        {pending ? "Saving…" : "Save password and sign in"}
      </Button>
    </form>
  );
}
