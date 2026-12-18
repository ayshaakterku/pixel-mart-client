import { ArrowRight, Search } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const assetTypes = [
  { label: "Website templates", note: "Next.js · Astro · HTML" },
  { label: "UI kits", note: "Figma · Tailwind" },
  { label: "Source code", note: "SaaS starters · bots" },
  { label: "Illustrations", note: "SVG · PNG packs" },
  { label: "E-books", note: "PDF guides" },
  { label: "Presentation decks", note: "Keynote · Slides" },
];

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border">
        <div
          aria-hidden="true"
          className="paper-grid pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]"
        />
        <div className="container-page relative grid items-center gap-12 py-16 md:py-24 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <Reveal className="space-y-7">
            <p className="eyebrow">Independent digital goods marketplace</p>
            <h1 className="font-display text-4xl font-semibold leading-[1.04] tracking-tight sm:text-5xl lg:text-[3.75rem]">
              Digital craft,
              <br />
              ready to <span className="italic text-brand">download</span>.
            </h1>
            <p className="max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
              Templates, UI kits, source code, illustrations and guides from independent
              creators. Every listing is reviewed before it goes live, paid for securely, and
              delivered instantly.
            </p>

            <form action="/explore" method="get" className="flex max-w-xl flex-col gap-2 sm:flex-row">
              <label htmlFor="hero-search" className="sr-only">
                Search digital products
              </label>
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="hero-search"
                  name="q"
                  type="search"
                  placeholder="Search templates, UI kits, creators…"
                  className="h-11 pl-10"
                />
              </div>
              <Button type="submit" size="lg" variant="brand">
                Search
                <ArrowRight className="size-4" />
              </Button>
            </form>

            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/explore">Explore products</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/become-seller">Start selling</Link>
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.12} className="grid grid-cols-2 gap-3 sm:gap-4">
            {assetTypes.map((asset, index) => (
              <div
                key={asset.label}
                className={
                  "surface-card flex min-h-32 flex-col justify-between p-4 transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-lift sm:min-h-36 sm:p-5 " +
                  (index % 3 === 0 ? "bg-card" : index % 3 === 1 ? "bg-secondary/60" : "bg-brand/6")
                }
              >
                <span className="inline-flex size-8 items-center justify-center rounded-lg bg-primary/8 font-display text-sm font-semibold text-brand">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className="text-sm font-semibold leading-snug text-foreground">{asset.label}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{asset.note}</p>
                </div>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="section-space">
        <div className="container-page max-w-3xl text-center">
          <p className="eyebrow">The storefront is taking shape</p>
          <h2 className="display-title mt-3">Browse the full catalogue</h2>
          <p className="mt-4 text-muted-foreground">
            Search, filters, creator profiles, secure checkout and downloads are being built on
            top of this foundation. Head to Explore to see products as they go live.
          </p>
          <Button asChild className="mt-6">
            <Link href="/explore">Open Explore</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
