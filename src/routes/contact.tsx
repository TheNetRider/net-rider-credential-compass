import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink, Globe, MapPin, Phone } from "lucide-react";

import { PageHero, SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — The Net Rider Certificate Verification" },
      {
        name: "description",
        content:
          "Contact The Net Rider administration about a certificate: call 03339991018 or visit www.thenetrider.com.",
      },
      { property: "og:title", content: "Contact — The Net Rider Certificate Verification" },
      {
        property: "og:description",
        content:
          "Contact The Net Rider administration about a certificate: call 03339991018 or visit www.thenetrider.com.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Contact,
});

function Contact() {
  return (
    <SiteLayout>
      <PageHero eyebrow="Contact" title="Contact The Net Rider administration">
        <p>
          If a certificate you hold could not be verified, or you have a question about our records,
          our administration team can help.
        </p>
      </PageHero>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-5 md:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-6 shadow-card">
            <Phone className="size-6 text-primary" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-bold text-navy">Phone</h2>
            <a href={SITE.phoneHref} className="mt-1 block text-muted-foreground hover:text-primary">
              {SITE.phone}
            </a>
          </div>
          <div className="rounded-xl border border-border bg-card p-6 shadow-card">
            <Globe className="size-6 text-primary" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-bold text-navy">Website</h2>
            <a
              href={SITE.website}
              target="_blank"
              rel="noreferrer"
              className="mt-1 block text-muted-foreground hover:text-primary"
            >
              {SITE.websiteLabel}
            </a>
          </div>
          <div className="rounded-xl border border-border bg-card p-6 shadow-card">
            <MapPin className="size-6 text-primary" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-bold text-navy">Locations</h2>
            <p className="mt-1 text-muted-foreground">{SITE.cities.join(" | ")}</p>
          </div>
        </div>

        <div className="mt-10 grid gap-4 rounded-xl bg-secondary p-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <p className="min-w-0 text-sm text-navy">
            To send a message, use the contact form on our main website. Please include the
            certificate number you are asking about.
          </p>
          <Button asChild>
            <a href={SITE.contactUrl} target="_blank" rel="noreferrer">
              Open contact form
              <ExternalLink aria-hidden="true" />
            </a>
          </Button>
        </div>
      </section>
    </SiteLayout>
  );
}
