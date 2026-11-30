import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { Brand } from "./Brand";

export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-navy px-4 py-10">
      <Link to="/" aria-label="The Net Rider home">
        <Brand tone="dark" />
      </Link>
      <div className="mt-8 w-full max-w-md rounded-2xl bg-card p-6 shadow-card sm:p-8">
        <h1 className="text-2xl font-bold text-navy">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        <div className="mt-6">{children}</div>
      </div>
      <Link to="/verify-certificate" className="mt-6 text-sm text-navy-muted hover:text-navy-foreground">
        ← Back to certificate verification
      </Link>
    </div>
  );
}
