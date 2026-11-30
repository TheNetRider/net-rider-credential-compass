import { Link } from "@tanstack/react-router";
import { Globe, MapPin, Phone } from "lucide-react";

import { SITE } from "@/lib/site";

import { Brand } from "./Brand";

export function SiteFooter() {
  return (
    <footer className="bg-navy-deep text-navy-foreground print:hidden">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Brand tone="dark" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-navy-muted">{SITE.tagline}</p>
        </div>

        <div>
          <h2 className="text-xs font-semibold tracking-[0.18em] text-cyan uppercase">Portal</h2>
          <ul className="mt-4 space-y-2 text-sm text-navy-muted">
            <li>
              <Link to="/verify-certificate" className="hover:text-navy-foreground">
                Verify Certificate
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-navy-foreground">
                About Us
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-navy-foreground">
                Contact
              </Link>
            </li>
            <li>
              <Link to="/admin/login" className="hover:text-navy-foreground">
                Administrator sign-in
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold tracking-[0.18em] text-cyan uppercase">Contact</h2>
          <ul className="mt-4 space-y-3 text-sm text-navy-muted">
            <li className="flex items-start gap-2">
              <Globe className="mt-0.5 size-4 shrink-0 text-cyan" aria-hidden="true" />
              <span>
                Website:{" "}
                <a
                  href={SITE.website}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-navy-foreground"
                >
                  {SITE.websiteLabel}
                </a>
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Phone className="mt-0.5 size-4 shrink-0 text-cyan" aria-hidden="true" />
              <span>
                Contact:{" "}
                <a href={SITE.phoneHref} className="hover:text-navy-foreground">
                  {SITE.phone}
                </a>
              </span>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-cyan" aria-hidden="true" />
              <span>{SITE.cities.join(" | ")}</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-navy-foreground/10">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-navy-muted sm:px-6">
          {SITE.copyright}
        </p>
      </div>
    </footer>
  );
}
