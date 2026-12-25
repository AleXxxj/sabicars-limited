import type { Metadata } from "next";
import { ScrollReveal } from "@/components/ScrollReveal";
import { ContactForm } from "@/components/forms/ContactForm";
import { Address } from "@/components/site/Address";
import { PageIntro } from "@/components/site/PageIntro";
import { ReplyPromise } from "@/components/site/ReplyPromise";
import { dealerJsonLd, jsonLdScript } from "@/lib/seo/structured-data";
import { PAY_SAFELY, pageAddress, site, whatsappLink } from "@/lib/site";

/** "Open every day" only while the published hours cover all seven days. */
const openEveryDay = new Set(site.hours.flatMap((h) => h.weekdays)).size === 7;

export const metadata: Metadata = {
  title: "Sabicars showroom in Igando, Lagos: address, phone and hours",
  description:
    `Visit the ${site.name} showroom at ${site.address.line1}, ${site.address.line2}, ${site.address.city}, or call ${site.phones[0].display}.${openEveryDay ? " Open every day." : ""}`,
  ...pageAddress("/contact"),
};

function Channel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-surface-1 p-6 md:p-8">
      <p className="text-sm font-medium text-text-muted">{title}</p>
      <div className="mt-4 text-text-secondary">{children}</div>
    </div>
  );
}

/**
 * Every way to reach Sabicars, with WhatsApp as one of them rather than the
 * only one — and a form that records the message with a reference, so a
 * conversation is never lost in one person's phone.
 */
export default function ContactPage() {
  return (
    <>
      <PageIntro eyebrow="Contact" title="Talk to Sabicars.">
        <p>Walk in, call or send a message. Every message gets a reference number, so nothing is lost between conversations.</p>
      </PageIntro>

      <section className="mx-auto max-w-7xl px-5 py-16 md:px-10 md:py-20">
        <div className="grid gap-px overflow-hidden rounded-t-2xl border border-white/[0.07] bg-border-subtle lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div className="grid content-start gap-px bg-border-subtle sm:grid-cols-2 lg:grid-cols-1">
            <Channel title="Visit">
              <Address />
              <a href={site.mapsUrl} target="_blank" rel="noopener noreferrer" className="group inline-flex min-h-11 items-center gap-1.5 text-[0.95rem] font-semibold text-green-300 hover:text-green-200 mt-3">
                Get directions →
              </a>
            </Channel>
            <Channel title="Opening hours">
              <ul className="space-y-3">
                {site.hours.map((h) => (
                  <li key={h.days}>
                    <span className="block text-text-primary">{h.days}</span>
                    <span className="figures text-sm">{h.time}</span>
                  </li>
                ))}
              </ul>
            </Channel>
          </div>
          {/* Satellite view, as on the legacy page: it shows the plaza itself, which is what a first-time visitor is looking for. */}
          <div className="relative min-h-80 bg-surface-2 md:min-h-[28rem]">
            <iframe
              src={site.mapEmbedUrl}
              title={`Map showing the ${site.name} showroom at ${site.address.premises}, ${site.address.area}, ${site.address.city}`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              className="absolute inset-0 size-full border-0"
            />
          </div>
        </div>
        <div className="grid gap-px overflow-hidden rounded-b-2xl border border-t-0 border-white/[0.07] bg-border-subtle sm:grid-cols-2">
          <Channel title="Call">
            <ul className="space-y-2">
              {site.phones.map((p) => (
                <li key={p.e164}>
                  <a href={`tel:${p.e164}`} className="figures text-lg text-text-primary hover:text-accent-text">
                    {p.display}
                  </a>
                </li>
              ))}
            </ul>
          </Channel>
          <Channel title="Write">
            <a href={`mailto:${site.email}`} className="block text-text-primary hover:text-accent-text">
              {site.email}
            </a>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="mt-3 block hover:text-text-primary">
              WhatsApp <span className="figures">{site.whatsapp.display}</span>
            </a>
            <a href={site.social.instagram} target="_blank" rel="noopener noreferrer" className="mt-3 block hover:text-text-primary">
              Instagram @{site.social.instagramHandle}
            </a>
            <a href={site.social.tiktok} target="_blank" rel="noopener noreferrer" className="mt-3 block hover:text-text-primary">
              TikTok @{site.social.tiktokHandle}
            </a>
          </Channel>
          <div className="sm:col-span-2">
            <Channel title="Before you pay">
              <p className="max-w-3xl">
                Our company name is <strong className="text-text-primary">{site.legalName}</strong>. {PAY_SAFELY} Not sure it is really us? Call one of
                the numbers above first.
              </p>
            </Channel>
          </div>
        </div>
      </section>

      <section className="border-t border-border-subtle">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 md:px-10 md:py-24 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <ScrollReveal>
            <p className="kicker">Send a message</p>
            <h2 className="mt-4 text-display-2">How can we help?</h2>
            <p className="mt-5 text-lg leading-relaxed text-text-secondary">
              Asking about one car? Use the form on that car’s page. It tells us which car you mean, so you get an answer faster.
            </p>
            <ReplyPromise className="mt-5" />
            <p className="mt-8 text-sm text-text-muted">
              {site.legalName} · CAC RC {site.rcNumber} ·{" "}
              <a href={site.cacSearchUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:text-text-primary hover:underline">
                verify on the CAC register
              </a>
            </p>
          </ScrollReveal>
          <ContactForm whatsappBase={whatsappLink()} />
        </div>
      </section>

      {/* The same address, phone and hours as above, for search engines and maps. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript({ "@context": "https://schema.org", ...dealerJsonLd() }) }} />
    </>
  );
}
