import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

type AuthShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  className?: string;
};

export function AuthShell({ eyebrow, title, description, children, className }: AuthShellProps) {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="paper-grid pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
      />
      <div className="container-page relative py-12 md:py-20">
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-border bg-card shadow-paper lg:grid-cols-[0.9fr_1.1fr]">
          <aside className="relative hidden flex-col justify-between bg-primary p-10 text-primary-foreground lg:flex">
            <Link href="/" aria-label="PixelMart home" className="inline-flex w-fit">
              <Logo inverted />
            </Link>
            <div className="space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[oklch(0.78_0.14_55)]">
                Paper &amp; Ink Marketplace
              </p>
              <p className="font-display text-3xl font-semibold leading-tight tracking-tight">
                Good tools deserve a calm place to be found.
              </p>
              <p className="text-sm leading-relaxed text-primary-foreground/70">
                One account for buying templates, UI kits and code — or opening a storefront of
                your own when you are ready to sell.
              </p>
            </div>
            <ul className="space-y-2.5 text-sm text-primary-foreground/80">
              <li className="flex items-center gap-2.5">
                <span className="size-1.5 rounded-full bg-[oklch(0.72_0.17_45)]" />
                Secure checkout &amp; instant downloads
              </li>
              <li className="flex items-center gap-2.5">
                <span className="size-1.5 rounded-full bg-[oklch(0.72_0.17_45)]" />
                Every product reviewed before going live
              </li>
              <li className="flex items-center gap-2.5">
                <span className="size-1.5 rounded-full bg-[oklch(0.72_0.17_45)]" />
                90% of every sale goes to the creator
              </li>
            </ul>
          </aside>

          <div className={cn("p-6 sm:p-10", className)}>
            <p className="eyebrow">{eyebrow}</p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              {title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{description}</p>
            <div className="mt-7">{children}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
