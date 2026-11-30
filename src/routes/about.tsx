import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Cpu, GraduationCap, Network } from "lucide-react";

import { PageHero, SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us — The Net Rider AI Based Software House" },
      {
        name: "description",
        content:
          "The Net Rider delivers AI solutions, network, cloud and cybersecurity services, and practical professional training.",
      },
      { property: "og:title", content: "About Us — The Net Rider AI Based Software House" },
      {
        property: "og:description",
        content:
          "The Net Rider delivers AI solutions, network, cloud and cybersecurity services, and practical professional training.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

const AREAS = [
  {
    icon: Cpu,
    title: "AI services & enterprise solutions",
    text: "Custom AI solutions, automation and intelligent systems built around how an organisation actually works.",
  },
  {
    icon: Network,
    title: "Network, cloud & cybersecurity",
    text: "Network infrastructure, cloud solutions and system protection that keep organisations connected and secure.",
  },
  {
    icon: GraduationCap,
    title: "Training & youth empowerment",
    text: "Physical, online, weekend and in-house programmes that teach practical, industry-relevant skills.",
  },
];

function About() {
  return (
    <SiteLayout>
      <PageHero eyebrow="About us" title="The Net Rider AI Based Software House">
        <p>{SITE.tagline}</p>
      </PageHero>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 className="text-2xl font-bold text-navy sm:text-3xl">Why this portal exists</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              Students who complete our professional training receive a certificate with a unique
              number. This portal lets the student, an employer, a university or any other
              organisation confirm that the certificate was genuinely issued by The Net Rider and is
              still valid.
            </p>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              Results come only from our official records, which are maintained by authorised
              administrators.
            </p>
            <Button asChild className="mt-6">
              <Link to="/verify-certificate">
                Verify a certificate
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <ul className="space-y-4">
            {AREAS.map((area) => (
              <li
                key={area.title}
                className="flex gap-4 rounded-xl border border-border bg-card p-5 shadow-card"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                  <area.icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-bold text-navy">{area.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{area.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-12 rounded-xl bg-secondary px-6 py-5 text-sm font-medium text-navy">
          Offices and training: {SITE.cities.join(" | ")}
        </p>
      </section>
    </SiteLayout>
  );
}
