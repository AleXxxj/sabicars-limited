import type { Metadata } from "next";
import { Suspense } from "react";
import { Logo } from "@/components/Logo";
import { authConfigured } from "@/lib/supabase/config";
import { SetPasswordForm } from "./SetPasswordForm";

export const metadata: Metadata = { title: "Set your password", robots: { index: false, follow: false } };

/**
 * Where the link in a new member of staff's welcome email lands (scripts/invite-staff.mts). Outside the signed-in
 * admin on purpose: the person has no password yet, and choosing one is what signs them in.
 */
export default function SetPasswordPage() {
  return (
    <main className="grid min-h-svh place-items-center px-5 py-16">
      <div className="w-full max-w-sm">
        <Logo />
        <h1 className="mt-10 text-display-3">Set your password</h1>
        <p className="mt-2 text-sm text-text-muted">Choose the password you will use to sign in to the Sabicars staff app. Only you will know it.</p>

        <div className="mt-8">
          <Suspense>
            <SetPasswordForm disabled={!authConfigured()} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
