import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
  Award,
  ExternalLink,
  Loader2,
  Phone,
  Printer,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  WifiOff,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { verifyCertificate, type VerifiedCertificate } from "@/lib/certificate-queries";
import { formatIssueDate, formatMarks, normalizeCertificateNumber } from "@/lib/certificates";
import { SITE } from "@/lib/site";

export const Route = createFileRoute("/verify-certificate")({
  validateSearch: (search: Record<string, unknown>): { id?: string } => {
    const raw = search["id"];
    if (typeof raw !== "string" && typeof raw !== "number") return {};
    const id = normalizeCertificateNumber(String(raw)).slice(0, 64);
    return id ? { id } : {};
  },
  head: () => ({
    meta: [
      { title: "Verify Certificate — The Net Rider AI Based Software House" },
      {
        name: "description",
        content:
          "Enter a certificate number to verify the authenticity of a professional training certificate issued by The Net Rider.",
      },
      { property: "og:title", content: "Verify Certificate — The Net Rider" },
      {
        property: "og:description",
        content:
          "Enter a certificate number to verify the authenticity of a professional training certificate issued by The Net Rider.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VerifyCertificatePage,
});

function VerifyCertificatePage() {
  const { id } = Route.useSearch();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [number, setNumber] = useState(id ?? "");
  const [inputError, setInputError] = useState<string | null>(null);

  useEffect(() => {
    setNumber(id ?? "");
  }, [id]);

  const result = useQuery({
    queryKey: ["verify-certificate", id],
    queryFn: () => verifyCertificate(id ?? ""),
    enabled: Boolean(id),
    staleTime: 0,
    gcTime: 0,
    retry: 1,
  });

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next = normalizeCertificateNumber(number).slice(0, 64);
    if (!next) {
      setInputError("Enter a certificate number to continue.");
      inputRef.current?.focus();
      return;
    }
    setInputError(null);
    if (next === id) {
      void queryClient.invalidateQueries({ queryKey: ["verify-certificate", id] });
    } else {
      void navigate({ to: ".", search: { id: next } });
    }
  }

  function startOver() {
    setNumber("");
    setInputError(null);
    void navigate({ to: ".", search: {} });
    window.scrollTo({ top: 0, behavior: "smooth" });
    inputRef.current?.focus();
  }

  const checking = Boolean(id) && result.isFetching;

  return (
    <SiteLayout>
      <section className="bg-navy text-navy-foreground print:hidden">
        <div className="mx-auto max-w-3xl px-4 pt-14 pb-28 text-center sm:px-6 sm:pt-20">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-navy-foreground/10 text-cyan ring-1 ring-navy-foreground/15">
            <Award className="size-7" aria-hidden="true" />
          </span>
          <h1 className="mt-6 text-3xl font-extrabold tracking-wide text-balance sm:text-4xl">
            OFFICIAL CERTIFICATE VERIFICATION
          </h1>
          <p className="mt-3 text-lg font-semibold text-cyan">
            Verify Your Achievement. Validate Your Success.
          </p>
          <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-navy-muted">
            Welcome to The Net Rider's Official Certificate Verification Portal. Enter your
            certificate number to verify the authenticity of your professional training certificate.
          </p>
        </div>
      </section>

      <section className="mx-auto -mt-16 max-w-3xl px-4 sm:px-6 print:hidden">
        <form
          onSubmit={onSubmit}
          noValidate
          className="rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8"
        >
          <label htmlFor="certificate-number" className="text-sm font-semibold text-navy">
            Certificate Number
          </label>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <Input
              id="certificate-number"
              ref={inputRef}
              value={number}
              onChange={(e) => {
                setNumber(e.target.value);
                if (inputError) setInputError(null);
              }}
              placeholder="Enter your certificate ID (e.g. TNR-2026-0001)"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={64}
              aria-invalid={inputError ? true : undefined}
              aria-describedby={inputError ? "certificate-number-error" : "certificate-number-help"}
              className="h-12 text-base"
            />
            <Button type="submit" size="lg" className="h-12 shrink-0 tracking-wide" disabled={checking}>
              {checking ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <Search aria-hidden="true" />
              )}
              VERIFY CERTIFICATE
            </Button>
          </div>
          {inputError ? (
            <p id="certificate-number-error" role="alert" className="mt-2 text-sm text-destructive">
              {inputError}
            </p>
          ) : null}
          <p
            id="certificate-number-help"
            className="mt-4 flex items-center gap-2 text-xs text-muted-foreground"
          >
            <ShieldCheck className="size-4 shrink-0 text-cyan-strong" aria-hidden="true" />
            Official verification powered by The Net Rider AI Based Software House.
          </p>
        </form>
      </section>

      <section
        aria-live="polite"
        className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14 print:max-w-none print:p-0"
      >
        {!id ? null : checking ? (
          <div className="flex items-center justify-center gap-3 rounded-2xl border border-border bg-card p-10 text-muted-foreground shadow-card">
            <Loader2 className="size-5 animate-spin" aria-hidden="true" />
            Checking official records…
          </div>
        ) : result.isError ? (
          <ErrorCard onRetry={() => void result.refetch()} />
        ) : result.data ? (
          <VerifiedCard certificate={result.data} onAnother={startOver} />
        ) : (
          <NotVerifiedCard onRetry={startOver} />
        )}
      </section>
    </SiteLayout>
  );
}

function VerifiedCard({
  certificate,
  onAnother,
}: {
  certificate: VerifiedCertificate;
  onAnother: () => void;
}) {
  const details: { label: string; value: string }[] = [
    { label: "Student Full Name", value: certificate.student_name },
    { label: "Certificate Number", value: certificate.certificate_number },
    { label: "Course Name", value: certificate.course_name },
    { label: "Grade", value: certificate.grade },
    { label: "Obtained Marks", value: formatMarks(certificate.marks) },
    { label: "Total Marks", value: formatMarks(certificate.total_marks) },
    { label: "Certificate Issue Date", value: formatIssueDate(certificate.issue_date) },
    { label: "Issuing Organization", value: `${SITE.fullName}.` },
  ];

  return (
    <article className="animate-rise overflow-hidden rounded-2xl border border-success/30 bg-card shadow-card print:rounded-none print:border-0 print:shadow-none">
      <div className="hidden border-b border-border pb-4 print:block">
        <p className="font-display text-lg font-extrabold tracking-[0.14em] text-navy">
          {SITE.line1}
        </p>
        <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground">{SITE.line2}</p>
        <p className="mt-2 text-sm text-muted-foreground">Official certificate verification record</p>
      </div>

      <div className="bg-success-soft px-6 py-8 text-center sm:px-10 print:bg-transparent print:px-0">
        <svg viewBox="0 0 56 56" className="mx-auto size-16 text-success" aria-hidden="true">
          <circle
            cx="28"
            cy="28"
            r="26"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            className="check-circle"
          />
          <path
            d="M16 29l8 8 16-17"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="check-mark"
          />
        </svg>
        <p className="mx-auto mt-4 inline-flex items-center gap-1.5 rounded-full bg-success px-4 py-1.5 text-xs font-bold tracking-[0.18em] text-success-foreground">
          <ShieldCheck className="size-4" aria-hidden="true" />
          VERIFIED
        </p>
        <h2 className="mt-4 text-2xl font-extrabold text-navy sm:text-3xl">CONGRATULATIONS!</h2>
        <p className="mx-auto mt-2 max-w-xl text-muted-foreground">
          This certificate has been successfully verified in The Net Rider's official records.
        </p>
      </div>

      <div className="px-6 py-8 sm:px-10 print:px-0">
        <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {details.map((item) => (
            <div key={item.label} className="border-b border-border pb-3">
              <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {item.label}
              </dt>
              <dd className="mt-1 text-base font-semibold break-words text-navy">{item.value}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-8 rounded-xl bg-secondary px-5 py-4 text-sm leading-relaxed text-navy print:bg-transparent print:px-0">
          Congratulations on your achievement! Your dedication, hard work and commitment to
          professional learning are recognized by The Net Rider.
        </p>

        <p className="mt-6 hidden text-xs text-muted-foreground print:block">
          Verified online at {SITE.websiteLabel} on{" "}
          {new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
          . Contact: {SITE.phone}
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row print:hidden">
          <Button type="button" onClick={() => window.print()}>
            <Printer aria-hidden="true" />
            Print Verification
          </Button>
          <Button type="button" variant="outline" onClick={onAnother}>
            <RotateCcw aria-hidden="true" />
            Verify Another Certificate
          </Button>
        </div>
      </div>
    </article>
  );
}

function NotVerifiedCard({ onRetry }: { onRetry: () => void }) {
  return (
    <article className="animate-rise overflow-hidden rounded-2xl border border-destructive/25 bg-card shadow-card">
      <div className="bg-destructive-soft px-6 py-8 text-center sm:px-10">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-card text-destructive ring-1 ring-destructive/25">
          <ShieldAlert className="size-7" aria-hidden="true" />
        </span>
        <p className="mx-auto mt-4 inline-flex rounded-full bg-destructive px-4 py-1.5 text-xs font-bold tracking-[0.18em] text-destructive-foreground">
          NOT VERIFIED
        </p>
        <h2 className="mt-4 text-2xl font-extrabold text-navy">
          CERTIFICATE COULD NOT BE VERIFIED
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-muted-foreground">
          We could not verify this certificate in The Net Rider's official records. Please check the
          certificate number and try again.
        </p>
      </div>
      <div className="px-6 py-8 sm:px-10">
        <p className="text-sm leading-relaxed text-navy">
          If you believe this certificate was officially issued to you, please contact The Net Rider
          administration for assistance.
        </p>
        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-secondary px-5 py-4">
            <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Phone
            </dt>
            <dd className="mt-1 font-semibold text-navy">
              <a href={SITE.phoneHref} className="inline-flex items-center gap-2 hover:text-primary">
                <Phone className="size-4" aria-hidden="true" />
                {SITE.phone}
              </a>
            </dd>
          </div>
          <div className="rounded-xl bg-secondary px-5 py-4">
            <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Website
            </dt>
            <dd className="mt-1 font-semibold break-all text-navy">
              <a href={SITE.contactUrl} target="_blank" rel="noreferrer" className="hover:text-primary">
                {SITE.contactUrl}
              </a>
            </dd>
          </div>
        </dl>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button type="button" onClick={onRetry}>
            <RotateCcw aria-hidden="true" />
            Try Again
          </Button>
          <Button asChild variant="outline">
            <a href={SITE.contactUrl} target="_blank" rel="noreferrer">
              Contact Administration
              <ExternalLink aria-hidden="true" />
            </a>
          </Button>
        </div>
      </div>
    </article>
  );
}

function ErrorCard({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-card">
      <WifiOff className="mx-auto size-8 text-warning" aria-hidden="true" />
      <h2 className="mt-4 text-xl font-bold text-navy">Verification is unavailable right now</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
        We could not reach the official records. This says nothing about the certificate itself —
        please check your connection and try again.
      </p>
      <Button type="button" className="mt-6" onClick={onRetry}>
        <RotateCcw aria-hidden="true" />
        Try Again
      </Button>
    </div>
  );
}
