import {
  ArrowRight,
  BadgeCheck,
  Download,
  FileSearch,
  HeartHandshake,
  ShieldCheck,
  Store,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/store/page-hero";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About",
  description:
    "PixelMart is a curated multi-vendor marketplace for independent creators selling templates, UI kits, source code, illustrations, e-books and presentation decks.",
};

const principles = [
  {
    title: "Curation over clutter",
    description:
      "Every product is reviewed by a human before it appears in the catalogue. Buyers spend less time filtering out noise.",
    icon: BadgeCheck,
  },
  {
    title: "Fair creator economics",
    description:
      "Sellers keep 90% of every sale. The 10% platform commission covers hosting, payments and moderation.",
    icon: HeartHandshake,
  },
  {
    title: "Clear product facts",
    description:
      "File type, file size, last update, tags and verified reviews sit on every listing, so expectations match delivery.",
    icon: FileSearch,
  },
  {
    title: "Secure by default",
    description:
      "Hosted Stripe Checkout handles payments, and private product files are delivered through short-lived signed links.",
    icon: ShieldCheck,
  },
];

const steps = [
  {
    title: "Buyers discover and compare",
    description:
      "Search across names, descriptions, tags and creators, then filter by category, price, rating and file type.",
    icon: FileSearch,
  },
  {
    title: "Creators publish with review",
    description:
      "Approved sellers upload previews and a private product file. Each listing is moderated before going live.",
    icon: Store,
  },
  {
    title: "Everyone gets clarity afterward",
    description:
      "Buyers keep secure downloads and verified reviews; sellers track sales, earnings and feedback in one place.",
    icon: Download,
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About PixelMart"
        title="A calmer marketplace for digital craft."
        description="PixelMart brings independent creators and practical buyers together in a curated storefront for templates, UI kits, source code, illustrations, e-books and presentation templates."
      >
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/explore">
              Explore products
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/become-seller">Become a seller</Link>
          </Button>
        </div>
      </PageHero>

      <section className="section-space">
        <div className="container-page grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <Reveal className="space-y-5">
            <p className="eyebrow">Why we built it</p>
            <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
              Good digital tools deserve a considered place to be found.
            </h2>
            <p className="text-base leading-7 text-muted-foreground">
              Most marketplaces reward volume. PixelMart is built around the opposite idea: fewer,
              better listings with enough information to make a confident decision. Buyers should
              know exactly what file they are getting, who made it, and what other buyers thought.
            </p>
            <p className="text-base leading-7 text-muted-foreground">
              For creators, that means a storefront that feels like a studio shelf rather than a
              crowded bazaar: straightforward publishing, admin review, transparent 90% net
              earnings and feedback from verified purchases.
            </p>
            <p className="text-base leading-7 text-muted-foreground">
              The name reflects the idea: crisp pixels and reliable files, presented with the
              warmth of paper and ink.
            </p>
          </Reveal>

          <Reveal delay={0.1} className="surface-card p-6 sm:p-8">
            <p className="eyebrow">What we optimise for</p>
            <ul className="mt-5 space-y-4">
              {principles.map((principle) => {
                const Icon = principle.icon;
                return (
                  <li key={principle.title} className="flex gap-3.5">
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">{principle.title}</h3>
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">
                        {principle.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="section-space border-y border-border bg-secondary/30">
        <div className="container-page space-y-10">
          <Reveal className="max-w-2xl">
            <p className="eyebrow">How the marketplace works</p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-4xl">
              Three sides of the same promise.
            </h2>
          </Reveal>
          <div className="grid gap-6 md:grid-cols-3">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <Reveal key={step.title} delay={index * 0.08}>
                  <article className="surface-card h-full p-6">
                    <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <h3 className="mt-4 font-display text-xl font-semibold tracking-tight">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {step.description}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-space">
        <div className="container-page">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-10 text-primary-foreground sm:px-10 sm:py-12">
              <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-2xl space-y-3">
                  <p className="text-xs font-semibold tracking-[0.18em] text-[oklch(0.8_0.13_55)] uppercase">
                    Join the marketplace
                  </p>
                  <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                    Browse with confidence or open your own storefront.
                  </h2>
                  <p className="text-sm leading-7 text-primary-foreground/75">
                    Buyers can start with any approved listing. Creators can apply to sell and
                    publish after a quick admin review.
                  </p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
                  <Button asChild size="lg" variant="brand">
                    <Link href="/explore">Explore products</Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="border-primary-foreground/25 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                  >
                    <Link href="/become-seller">Start selling</Link>
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
