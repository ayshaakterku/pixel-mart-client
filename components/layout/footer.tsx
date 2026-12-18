import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import {
  GithubIcon,
  LinkedinIcon,
  Logo,
  XLogoIcon,
} from "@/components/brand/logo";
import { siteConfig } from "@/lib/site";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto bg-primary text-primary-foreground">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.25fr] lg:gap-8 lg:py-16">
        <div className="max-w-sm space-y-4">
          <Link href="/" aria-label={`${siteConfig.name} home`} className="inline-flex">
            <Logo inverted />
          </Link>
          <p className="text-sm leading-relaxed text-primary-foreground/70">
            A curated marketplace for templates, UI kits, code, illustrations and learning
            assets — built so independent creators can sell with confidence and buyers can
            download in seconds.
          </p>
          <div className="flex items-center gap-2 pt-1">
            <a
              href={siteConfig.socials.x}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="PixelMart on X"
              className="inline-flex size-9 items-center justify-center rounded-xl border border-primary-foreground/15 text-primary-foreground/80 transition-colors hover:border-primary-foreground/40 hover:text-primary-foreground"
            >
              <XLogoIcon />
            </a>
            <a
              href={siteConfig.socials.github}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="PixelMart on GitHub"
              className="inline-flex size-9 items-center justify-center rounded-xl border border-primary-foreground/15 text-primary-foreground/80 transition-colors hover:border-primary-foreground/40 hover:text-primary-foreground"
            >
              <GithubIcon className="size-4" />
            </a>
            <a
              href={siteConfig.socials.linkedin}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="PixelMart on LinkedIn"
              className="inline-flex size-9 items-center justify-center rounded-xl border border-primary-foreground/15 text-primary-foreground/80 transition-colors hover:border-primary-foreground/40 hover:text-primary-foreground"
            >
              <LinkedinIcon className="size-4" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-foreground/50">
            Marketplace
          </h3>
          <ul className="mt-4 space-y-3 text-sm">
            {siteConfig.footerLinks.marketplace.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-primary-foreground/80 underline-offset-4 transition-colors hover:text-primary-foreground hover:underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-foreground/50">
            Legal
          </h3>
          <ul className="mt-4 space-y-3 text-sm">
            {siteConfig.footerLinks.legal.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-primary-foreground/80 underline-offset-4 transition-colors hover:text-primary-foreground hover:underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/login"
                className="text-primary-foreground/80 underline-offset-4 transition-colors hover:text-primary-foreground hover:underline"
              >
                Login
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-foreground/50">
            Contact
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-primary-foreground/80">
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 size-4 shrink-0 text-primary-foreground/55" />
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className="underline-offset-4 hover:text-primary-foreground hover:underline"
              >
                {siteConfig.contact.email}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone className="mt-0.5 size-4 shrink-0 text-primary-foreground/55" />
              <a
                href={`tel:${siteConfig.contact.phone.replace(/\s+/g, "")}`}
                className="underline-offset-4 hover:text-primary-foreground hover:underline"
              >
                {siteConfig.contact.phone}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary-foreground/55" />
              <span>{siteConfig.contact.address}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-primary-foreground/10">
        <div className="container-page flex flex-col items-start justify-between gap-2 py-5 text-xs text-primary-foreground/60 sm:flex-row sm:items-center">
          <p>© {year} {siteConfig.name}. All rights reserved.</p>
          <p>Secure checkout · Instant downloads · 90% creator share</p>
        </div>
      </div>
    </footer>
  );
}
