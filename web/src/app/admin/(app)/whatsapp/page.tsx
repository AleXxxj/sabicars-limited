import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ConnectWhatsApp, UsePermanentToken } from "@/components/admin/ConnectWhatsApp";
import { can, requireStaff } from "@/lib/auth";
import { displayNumber, envLine } from "@/lib/whatsapp";
import { connectedLine } from "@/lib/whatsapp-line";

export const metadata: Metadata = { title: "WhatsApp · Admin", robots: { index: false, follow: false } };

const atTime = (iso: string) =>
  new Date(iso).toLocaleString("en-NG", { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Africa/Lagos" });

/**
 * Which WhatsApp number Sabi answers, and the button that connects Sabicars'
 * own. The owner's page: connecting a number gives the site the right to
 * send as the business.
 */
export default async function WhatsAppPage() {
  const me = await requireStaff();
  if (!can.manageStaff(me)) redirect("/admin");
  const line = await connectedLine(true);
  const test = envLine();
  const appId = process.env.NEXT_PUBLIC_META_APP_ID ?? "1741443140822331";
  const configId = process.env.NEXT_PUBLIC_WHATSAPP_SIGNUP_CONFIG_ID ?? "";

  return (
    <>
      <p className="eyebrow">Sabi on WhatsApp</p>
      <h1 className="mt-2 text-display-3">WhatsApp</h1>

      <section className="mt-8 max-w-3xl border-y border-border-subtle py-6">
        <h2 className="text-lg font-semibold">The number Sabi answers</h2>
        {line ? (
          <dl className="mt-4 grid gap-3 text-text-secondary sm:grid-cols-[11rem_1fr]">
            <dt className="font-semibold text-text-primary">Sabicars&apos; number</dt>
            <dd>
              {line.display}
              {line.name ? ` · ${line.name}` : ""}
            </dd>
            <dt className="font-semibold text-text-primary">Connected</dt>
            <dd>
              {atTime(line.connectedAt)} by {line.connectedBy}
            </dd>
            <dt className="font-semibold text-text-primary">Sending key</dt>
            <dd>
              {line.usePermanentToken ? (
                "Permanent: it never expires."
              ) : (
                <>
                  <span className="text-accent-text">
                    The sign-up&apos;s key, which stops on {atTime(new Date(new Date(line.connectedAt).getTime() + 60 * 86_400_000).toISOString())}.
                  </span>{" "}
                  In Meta Business settings, System users, Sabi WhatsApp, Assign assets: give it the new WhatsApp account with full control. Then:
                  <div className="mt-3">
                    <UsePermanentToken />
                  </div>
                </>
              )}
            </dd>
            <dt className="font-semibold text-text-primary">Past chats</dt>
            <dd>
              {line.historyDeclined
                ? "Not shared: the past chats were not allowed during sign-up."
                : line.historySync.startsWith("asked")
                  ? `${line.pastChatsImported ?? 0} messages copied${line.historyDone ? ", all received" : " so far; Meta sends them in parts"}. They are in Conversations, marked "Past WhatsApp chat".`
                  : line.historySync}
            </dd>
          </dl>
        ) : (
          <p className="mt-3 text-text-secondary">
            Only Meta&apos;s test number{test ? ` (id ${test.phoneNumberId})` : ""} is connected. Sabi answers the phones on its test list, nobody else.
          </p>
        )}
      </section>

      <section className="mt-10 max-w-3xl">
        <h2 className="text-lg font-semibold">{line ? "Connect again" : "Connect Sabicars' own number"}</h2>
        <ol className="mt-4 grid list-decimal gap-2 pl-5 text-text-secondary">
          <li>Have the shop phone with you, with the WhatsApp Business app updated.</li>
          <li>Press the button. Meta&apos;s window opens: sign in to Facebook and choose the Sabicars Limited business.</li>
          <li>
            When it asks for a number, choose to connect the one on the WhatsApp Business app, {displayNumber("2348055065825")}, and scan the QR code it shows with
            the shop phone.
          </li>
          <li>Allow it to share past chats: they are copied once, and only on the day of connecting.</li>
        </ol>
        <p className="mt-4 text-sm text-text-muted">
          The shop phone keeps working as before. Messages typed on it show here as the team&apos;s, and Sabi keeps quiet in that chat for a while, so two
          voices never answer at once. WhatsApp only allows a free reply within 24 hours of a person&apos;s last message, so old chats are for reading,
          not for Sabi to answer.
        </p>
        <div className="mt-6">
          {configId ? (
            <ConnectWhatsApp appId={appId} configId={configId} connected={Boolean(line)} />
          ) : (
            <p className="text-danger">
              The button needs NEXT_PUBLIC_WHATSAPP_SIGNUP_CONFIG_ID: Meta&apos;s sign-up setting for the Sabicars Messaging app. Add it in Vercel and
              redeploy.
            </p>
          )}
        </div>
      </section>
    </>
  );
}
