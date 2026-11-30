import type { ReactNode } from "react";

import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <section className="bg-navy text-navy-foreground print:hidden">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <p className="text-xs font-semibold tracking-[0.22em] text-cyan uppercase">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-3xl font-extrabold text-balance sm:text-5xl">{title}</h1>
        {children ? (
          <div className="mt-5 max-w-2xl text-base leading-relaxed text-navy-muted">{children}</div>
        ) : null}
      </div>
    </section>
  );
}
