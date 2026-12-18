import {
  ArrowRight,
  BadgeDollarSign,
  BookOpen,
  CheckCircle2,
  FileLock2,
  Image as ImageIcon,
  LayoutTemplate,
  MonitorSmartphone,
  Presentation,
  ShieldCheck,
  Sparkles,
  Store,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { SellerApplicationPanel } from "@/components/seller/seller-application-panel";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Become a Seller",
  description:
    "Open a storefront on PixelMart and sell website templates, UI kits, illustrations, source code, e-books and presentation templates to buyers worldwide.",
};

const sellItems = [
  {
    title: "Website templates",
    blurb: "Editorial portfolios, landing pages and full site starters.",
    icon: LayoutTemplate,
  },
  {
    title: "UI kits & icons",
    blurb: "Design systems, component libraries and icon sets.",
    icon: MonitorSmartphone,
  },
  {
    title: "Illustrations & graphics",
    blurb: "Art prints, pattern packs, mockups and SVG assets.",
    icon: ImageIcon,
  },
  {
    title: "Code & plugins",
    blurb: "Boilerplates, scripts and reusable developer tools.",
    icon: Sparkles,
  },
  {
    title: "E-books & guides",
    blurb: "Practical handbooks for designers and makers.",
    icon: BookOpen,
  },
  {
    title: "Presentation templates",
    blurb: "Pitch decks, slide systems and keynote layouts.",
    icon: Presentation,
  },
];

const steps = [
  {
    number: "01",
    title: "Apply with your store details",
    description:
      "Sign in and tell us your store name, what you make, how to reach you and links to your work.",
  },
  {
    number: "02",
    title: "Get reviewed by an admin",
    description:
      "A human reviews every application. When approved, your account switches from buyer to seller.",
  },
  {
    number: "03",
    title: "Publish your products",
    description:
      "Add product details, preview images and a private file. Each listing is moderated before it goes live.",
  },
  {
    number: "04",
    title: "Track every sale clearly",
    description:
      "See gross sales, the flat 10% platform commission and your 90% net in your seller dashboard.",
  },
];

export default function BecomeSellerPage() {
  return (
    <>
      <section className="paper-grid border-b border-border">
        <div className="container-page grid items-center gap-12 py-16 md:py-24 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal className="space-y-6">
            <p className="eyebrow">Sell on PixelMart</p>
            <h1 className="display-title max-w-2xl">
              Turn your digital craft into a calm, trusted storefront.
            </h1>
            <p className="max-w-xl text-base leading-7 text-muted-foreground">
              PixelMart is a curated marketplace for independent creators. Apply once, publish
              polished digital products, and let buyers download securely with files delivered
              through private signed links.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <a href="#apply">
                  Start your application
                  <ArrowRight className="size-4" />
                </a>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link href="/explore">Explore the marketplace</Link>
              </Button>
            </div>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 pt-1 text-sm text-muted-foreground">
              {["10% flat commission", "Keep 90% net", "Admin-reviewed listings"].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-moss" />
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="surface-card relative overflow-hidden p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <Store className="size-4" />
                  </span>
                  <div>
                    <p className="font-display text-lg font-semibold leading-none tracking-tight">
                      Creator storefront
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">Paper &amp; Ink Studio</p>
                  </div>
                </div>
                <span className="rounded-full bg-gold/25 px-2.5 py-1 text-[11px] font-semibold text-gold-foreground">
                  In review
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                {sellItems.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className={
                        index === 0
                          ? "col-span-2 flex items-start gap-3 rounded-2xl border border-border bg-muted/50 p-4"
                          : "rounded-2xl border border-border bg-card p-3.5"
                      }
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand/12 text-brand">
                        <Icon className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold leading-snug">{item.title}</p>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                          {item.blurb}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-primary px-4 py-3.5 text-primary-foreground">
                <div>
                  <p className="text-xs text-primary-foreground/65">What you keep per sale</p>
                  <p className="font-display text-2xl font-semibold leading-tight">90% net</p>
                </div>
                <BadgeDollarSign className="size-7 text-[oklch(0.78_0.15_65)]" />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section-space">
        <div className="container-page space-y-10">
          <Reveal className="max-w-2xl space-y-3">
            <p className="eyebrow">How selling works</p>
            <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
              From application to first sale in four clear steps.
            </h2>
          </Reveal>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <Reveal key={step.number} delay={index * 0.05}>
                <div className="surface-card h-full space-y-3 p-6">
                  <span className="font-display text-3xl font-semibold text-brand/80">
                    {step.number}
                  </span>
                  <h3 className="text-lg font-semibold leading-snug">{step.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{step.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-muted/40 py-16 md:py-20">
        <div className="container-page grid gap-6 md:grid-cols-3">
          {[
            {
              icon: FileLock2,
              title: "Private files by default",
              description:
                "Product files live in a private bucket. Buyers download through short-lived signed links after a verified purchase.",
            },
            {
              icon: BadgeDollarSign,
              title: "One transparent commission",
              description:
                "Every sale shows gross, a flat 10% commission and your 90% net — no hidden fees in the numbers you see.",
            },
            {
              icon: ShieldCheck,
              title: "Moderated for buyer trust",
              description:
                "Admins review each listing before it is published, and rejected products tell you exactly what to fix.",
            },
          ].map((item, index) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.title} delay={index * 0.05}>
                <div className="h-full space-y-3">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-card text-brand shadow-paper">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="font-display text-xl font-semibold tracking-tight">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section id="apply" className="section-space scroll-mt-20">
        <div className="container-page space-y-8">
          <Reveal className="max-w-2xl space-y-3">
            <p className="eyebrow">Seller application</p>
            <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
              Apply to open your storefront.
            </h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Applications are reviewed by an administrator. You can track whether your application
              is pending, approved or rejected right on this page.
            </p>
          </Reveal>
          <SellerApplicationPanel />
        </div>
      </section>
    </>
  );
}
