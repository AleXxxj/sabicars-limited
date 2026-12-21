"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { connectWhatsApp, switchToPermanentToken as switchToPermanent, type ConnectResult } from "@/lib/actions/whatsapp-connect";

/**
 * The "Connect WhatsApp" button: opens Meta's own sign-up window (Embedded
 * Signup), set for a number that stays on the WhatsApp Business app
 * ("coexistence"). The owner signs in to Meta, picks the shop number and
 * scans a QR code with the shop phone; everything there happens on Meta's
 * pages, not ours. Meta then hands this page a one-time code, which goes to
 * the server to finish (lib/actions/whatsapp-connect.ts).
 */

declare global {
  interface Window {
    FB?: {
      init: (o: Record<string, unknown>) => void;
      login: (cb: (r: { authResponse?: { code?: string } | null }) => void, o: Record<string, unknown>) => void;
    };
    fbAsyncInit?: () => void;
  }
}

const SDK = "https://connect.facebook.net/en_US/sdk.js";

function loadSdk(appId: string): Promise<void> {
  if (window.FB) return Promise.resolve();
  return new Promise((resolve, reject) => {
    window.fbAsyncInit = () => {
      window.FB!.init({ appId, autoLogAppEvents: true, xfbml: false, version: "v25.0" });
      resolve();
    };
    const s = document.createElement("script");
    s.src = SDK;
    s.async = true;
    s.defer = true;
    s.crossOrigin = "anonymous";
    s.onerror = () => reject(new Error("Meta's sign-up could not load. Check the connection, or turn off an ad blocker, and try again."));
    document.body.appendChild(s);
  });
}

export function ConnectWhatsApp({ appId, configId, connected }: { appId: string; configId: string; connected: boolean }) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ConnectResult | null>(null);
  const session = useRef<{ wabaId?: string; phoneNumberId?: string }>({});

  useEffect(() => {
    // Meta's window says which account and number it set up, in a message to this page.
    const listen = (event: MessageEvent) => {
      if (!/(^|\.)facebook\.com$/.test(new URL(event.origin).hostname)) return;
      try {
        const data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
        if (data?.type !== "WA_EMBEDDED_SIGNUP") return;
        if (typeof data.event === "string" && data.event.startsWith("FINISH")) {
          session.current = { wabaId: data.data?.waba_id, phoneNumberId: data.data?.phone_number_id };
        } else if (data.event === "CANCEL") {
          setResult({ ok: false, message: "The sign-up was closed before the end. Nothing was changed." });
        } else if (data.event === "ERROR") {
          setResult({ ok: false, message: `Meta reported a problem: ${data.data?.error_message ?? "no details"}.` });
        }
      } catch {
        /* Another message from Meta's page, not ours. */
      }
    };
    window.addEventListener("message", listen);
    return () => window.removeEventListener("message", listen);
  }, []);

  const start = async () => {
    setResult(null);
    setBusy(true);
    session.current = {};
    try {
      await loadSdk(appId);
    } catch (e) {
      setResult({ ok: false, message: (e as Error).message });
      setBusy(false);
      return;
    }
    window.FB!.login(
      (response) => {
        const code = response.authResponse?.code;
        if (!code) {
          setBusy(false);
          setResult((r) => r ?? { ok: false, message: "The sign-up did not finish. Nothing was changed." });
          return;
        }
        // The account id arrives by message just before this; give it a moment if it is late.
        const finish = async (tries = 0): Promise<void> => {
          const { wabaId, phoneNumberId } = session.current;
          if (!wabaId && tries < 10) {
            await new Promise((r) => setTimeout(r, 300));
            return finish(tries + 1);
          }
          if (!wabaId) {
            setResult({ ok: false, message: "Meta did not say which WhatsApp account it set up. Try again." });
            return;
          }
          setResult(await connectWhatsApp({ code, wabaId, phoneNumberId }));
        };
        void finish().finally(() => setBusy(false));
      },
      {
        config_id: configId,
        response_type: "code",
        override_default_response_type: true,
        extras: { setup: {}, featureType: "whatsapp_business_app_onboarding", sessionInfoVersion: "3" },
      },
    );
  };

  return (
    <div>
      <Button type="button" onClick={start} disabled={busy}>
        {busy ? "Connecting…" : connected ? "Connect again" : "Connect Sabicars WhatsApp"}
      </Button>
      {result && (
        <p role="status" className={`mt-4 max-w-2xl ${result.ok ? "text-success" : "text-danger"}`}>
          {result.message}
        </p>
      )}
    </div>
  );
}

/** The owner's button to move the connected number onto the token that never expires. */
export function UsePermanentToken() {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ConnectResult | null>(null);
  return (
    <div>
      <Button
        type="button"
        variant="secondary"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setResult(await switchToPermanent().finally(() => setBusy(false)));
        }}
      >
        {busy ? "Checking…" : "Use the permanent token"}
      </Button>
      {result && (
        <p role="status" className={`mt-3 max-w-2xl ${result.ok ? "text-success" : "text-danger"}`}>
          {result.message}
        </p>
      )}
    </div>
  );
}
