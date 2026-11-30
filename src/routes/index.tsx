import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, Building2, GraduationCap, Search, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";

import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { normalizeCertificateNumber } from "@/lib/certificates";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "The Net Rider — Official Certificate Verification Portal" },
      {
        name: "description",
        content:
          "Check the authenticity of a professional training certificate issued by The Net Rider AI Based Software House.",
      },
      { property: "og:title", content: "The Net Rider — Official Certificate Verification Portal" },
      {
        property: "og:description",
        content:
          "Check the authenticity of a professional training certificate issued by The Net Rider AI Based Software House.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const AUDIENCES = [
  {
    icon: GraduationCap,
    title: "Students",
    text: "Confirm that your certificate is on record and share the result with confidence.",
  },
  {
    icon: Building2,
    title: "Employers",
    text: "Check a candidate's training certificate directly against our official records.",
  },
  {
    icon: ShieldCheck,
    title: "Universities & organisations",
    text: "Validate a certificate independently, without contacting our office first.",
  },
];

const STEPS = [
  { title: "Find the certificate number", text: "It is printed on the certificate, for example TNR-2026-0001." },
  { title: "Enter it in the portal", text: "Spaces and capital letters do not matter — we tidy the number for you." },
  { title: "See the official result", text: "A verified certificate shows the student, course, grade, marks and issue date." },
];

function Index() {
  const navigate = useNavigate();
  const [number, setNumber] = useState("");

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const id = normalizeCertificateNumber(number).slice(0, 64);
    void navigate({ to: "/verify-certificate", search: id ? { id } : {} });
  }

  return (
    <SiteLayout>
      <section className="bg-navy text-navy-foreground">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="animate-rise">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.22em] text-cyan uppercase">
              <BadgeCheck className="size-4" aria-hidden="true" />
              Official records
            </p>
            <h1 className="mt-4 text-4xl font-extrabold text-balance sm:text-5xl">
              Official Certificate Verification
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-navy-muted">
              Verify Your Achievement. Validate Your Success. Every certificate issued by The Net
              Rider can be checked here against our official records.
            </p>
          </div>

          <form
            onSubmit={onSubmit}
            className="animate-rise rounded-2xl bg-card p-6 text-card-foreground shadow-card sm:p-8"
          >
            <label htmlFor="home-certificate-number" className="text-sm font-semibold text-navy">
              Certificate Number
            </label>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <Input
                id="home-certificate-number"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                placeholder="e.g. TNR-2026-0001"
                autoComplete="off"
                maxLength={64}
                className="h-11"
              />
              <Button type="submit" size="lg" className="h-11 shrink-0">
                <Search aria-hidden="true" />
                Verify
              </Button>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Official verification powered by The Net Rider AI Based Software House.
            </p>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-2xl font-bold text-navy sm:text-3xl">Who uses this portal</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {AUDIENCES.map((item) => (
            <div key={item.title} className="rounded-xl border border-border bg-card p-6 shadow-card">
              <span className="flex size-11 items-center justify-center rounded-lg bg-accent text-primary">
                <item.icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-navy">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-secondary">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-2xl font-bold text-navy sm:text-3xl">How verification works</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-navy text-sm font-bold text-navy-foreground">
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-bold text-navy">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <Button asChild size="lg" className="mt-10">
            <Link to="/verify-certificate">
              Verify a certificate
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>
    </SiteLayout>
  );
}
