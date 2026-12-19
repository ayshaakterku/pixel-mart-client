import {
  ArrowRight,
  BadgeCheck,
  Download,
  FileSearch,
  PackageOpen,
  Quote,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { AiFinderPreview } from "@/components/store/ai-finder-preview";
import { AssetMosaic } from "@/components/store/asset-mosaic";
import { ProductCard } from "@/components/store/product-card";
import { RetryButton } from "@/components/store/retry-button";
import { SearchForm } from "@/components/store/search-form";
import { SectionHeading } from "@/components/store/section-heading";
import { StarRating } from "@/components/store/star-rating";
import { StoreEmptyState } from "@/components/store/store-empty-state";
import { UserAvatar } from "@/components/store/user-avatar";
import { Button } from "@/components/ui/button";
import {
  formatDate,
  type HomeOverview,
  type PublicCreator,
  type PublicProduct,
  type PublicReview,
} from "@/lib/catalog";
import { getHomeOverview } from "@/lib/public-api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "PixelMart — Digital Product Marketplace",
  description:
    "Discover website templates, UI kits, source code, illustrations, e-books and presentation decks from independent creators. Secure checkout and instant downloads.",
};

const quickTags = ["Website template", "UI kit", "Figma", "Source code", "E-book", "Pitch deck"];

const whyItems = [
  {
    title: "Secure purchase",
    description:
      "Payments run through hosted Stripe Checkout in test mode, so card details never touch PixelMart servers.",
    icon: ShieldCheck,
  },
  {
    title: "Instant downloads",
    description:
      "Once payment is confirmed, buyers receive short-lived signed links straight to the private product file.",
    icon: Download,
  },
  {
    title: "Creator-friendly tools",
    description:
      "Independent sellers keep 90% of every sale, with clear product tools and an admin-reviewed storefront.",
    icon: Store,
  },
  {
    title: "Transparent product info",
    description:
      "Every approved listing shows the file type, file size, last update, tags and verified buyer reviews.",
    icon: FileSearch,
  },
];

const steps = [
  {
    number: "01",
    title: "Find your asset",
    description:
      "Search by name, creator, software or format, then combine category, price and rating filters in Explore.",
    icon: Search,
  },
  {
    number: "02",
    title: "Check out securely",
    description:
      "Review the price and discount, then complete payment through Stripe's hosted checkout page.",
    icon: BadgeCheck,
  },
  {
    number: "03",
    title: "Download and build",
    description:
      "Your files unlock right after payment and stay available from your buyer dashboard.",
    icon: Download,
  },
];

function ProductGrid({ products }: { products: PublicProduct[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

function ProductsOrEmpty({
  products,
  emptyTitle,
  emptyDescription,
}: {
  products: PublicProduct[];
  emptyTitle: string;
  emptyDescription: string;
}) {
  if (products.length === 0) {
    return (
      <StoreEmptyState
        icon={PackageOpen}
        title={emptyTitle}
        description={emptyDescription}
        className="bg-card/70"
      />
    );
  }
  return <ProductGrid products={products} />;
}

function CreatorCard({ creator }: { creator: PublicCreator }) {
  return (
    <article className="surface-card flex h-full flex-col items-center p-6 text-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift">
      <UserAvatar name={creator.name} image={creator.image} className="size-20 text-xl" />
      <h3 className="mt-4 font-display text-xl font-semibold tracking-tight">{creator.name}</h3>
      <p className="mt-1 line-clamp-3 min-h-12 text-sm leading-6 text-muted-foreground">
        {creator.bio || "Independent creator publishing digital assets on PixelMart."}
      </p>
      <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
        <Sparkles aria-hidden="true" className="size-3.5" />
        {creator.publishedCount} published {creator.publishedCount === 1 ? "product" : "products"}
      </p>
      <div className="mt-auto w-full pt-5">
        <Button asChild variant="outline" className="w-full">
          <Link href={`/creators/${creator.id}`}>View storefront</Link>
        </Button>
      </div>
    </article>
  );
}

function ReviewCard({ review }: { review: PublicReview }) {
  return (
    <article className="surface-card flex h-full flex-col p-5">
      <div className="flex items-center justify-between gap-2">
        <StarRating rating={review.rating} size="md" />
        <Quote aria-hidden="true" className="size-5 text-brand/40" />
      </div>
      <blockquote className="mt-3 flex-1 text-sm leading-6 text-foreground/90">
        &ldquo;{review.comment}&rdquo;
      </blockquote>
      <div className="mt-4 flex items-center gap-3 border-t border-border pt-4">
        <UserAvatar name={review.buyer?.name ?? "PixelMart Buyer"} image={review.buyer?.image} className="size-9 text-xs" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{review.buyer?.name ?? "PixelMart Buyer"}</p>
          <p className="flex items-center gap-1 text-[11px] text-moss">
            <BadgeCheck aria-hidden="true" className="size-3" />
            Verified buyer
            {review.createdAt ? <span className="text-muted-foreground"> · {formatDate(review.createdAt)}</span> : null}
          </p>
        </div>
      </div>
      {review.product ? (
        <Link
          href={`/product/${review.product.slug}`}
          className="mt-3 line-clamp-1 text-xs font-medium text-brand underline-offset-4 hover:underline"
        >
          on {review.product.name}
        </Link>
      ) : null}
    </article>
  );
}

export default async function HomePage() {
  let home: HomeOverview | null = null;
  let loadError: string | null = null;
  try {
    home = await getHomeOverview();
  } catch (error) {
    loadError = error instanceof Error ? error.message : "The storefront could not be loaded.";
  }

  const stats = home?.stats;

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
            <h1 className="font-display text-4xl leading-[1.04] font-semibold tracking-tight sm:text-5xl lg:text-[3.75rem]">
              Digital craft,
              <br />
              ready to <span className="text-brand italic">download</span>.
            </h1>
            <p className="max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
              Templates, UI kits, source code, illustrations and guides from independent
              creators. Every listing is reviewed before it goes live, paid for securely, and
              delivered instantly.
            </p>

            <div className="max-w-xl">
              <SearchForm
                id="hero-search"
                placeholder="Search templates, UI kits, creators, software..."
                ariaLabel="Search digital products by name, creator, software or asset type"
              />
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>Popular:</span>
                {quickTags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/explore?q=${encodeURIComponent(tag)}`}
                    className="rounded-full border border-border bg-card px-2.5 py-1 font-medium text-foreground transition-colors hover:border-brand/40 hover:text-brand"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/explore">
                  Explore products
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/become-seller">Start selling</Link>
              </Button>
            </div>

            {stats ? (
              <dl className="grid max-w-xl grid-cols-3 gap-3 border-t border-border pt-5">
                <div>
                  <dt className="text-xs text-muted-foreground">Approved products</dt>
                  <dd className="mt-1 font-display text-2xl font-semibold tracking-tight">
                    {stats.approvedProducts}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Active creators</dt>
                  <dd className="mt-1 font-display text-2xl font-semibold tracking-tight">
                    {stats.activeCreators}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Products sold</dt>
                  <dd className="mt-1 font-display text-2xl font-semibold tracking-tight">
                    {stats.totalSales}
                  </dd>
                </div>
              </dl>
            ) : null}
          </Reveal>

          <Reveal delay={0.12}>
            <AssetMosaic />
          </Reveal>
        </div>
      </section>

      <section className="pt-12 md:pt-16">
        <div className="container-page">
          <Reveal>
            <AiFinderPreview />
          </Reveal>
        </div>
      </section>

      {loadError ? (
        <section className="pt-10">
          <div className="container-page">
            <div
              role="alert"
              className="surface-card flex flex-col items-start justify-between gap-4 border-destructive/30 bg-destructive/5 p-5 sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-semibold text-foreground">
                  Live storefront data couldn&apos;t be loaded right now.
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{loadError}</p>
              </div>
              <RetryButton />
            </div>
          </div>
        </section>
      ) : null}

      <section className="section-space">
        <div className="container-page space-y-8">
          <Reveal>
            <SectionHeading
              eyebrow="Featured products"
              title="Hand-picked from the marketplace"
              description="Six approved listings our curation favours right now, chosen from real ratings, sales and recency."
              action={{ label: "View all products", href: "/explore" }}
            />
          </Reveal>
          <Reveal delay={0.08}>
            <ProductsOrEmpty
              products={home?.featured ?? []}
              emptyTitle="No approved products yet"
              emptyDescription="As soon as a seller publishes and an admin approves a listing, it will appear here automatically."
            />
          </Reveal>
        </div>
      </section>

      <section className="section-space border-y border-border bg-secondary/30">
        <div className="container-page space-y-8">
          <Reveal>
            <SectionHeading
              eyebrow="Trending now"
              title="What buyers are picking up"
              description="Approved products ranked by total sales, so the list moves as real purchases come in."
              action={{ label: "See best selling", href: "/explore?sort=best_selling" }}
            />
          </Reveal>
          <Reveal delay={0.08}>
            <ProductsOrEmpty
              products={home?.trending ?? []}
              emptyTitle="Nothing trending yet"
              emptyDescription="Trending ranks approved products by total sales. Publish a few products and this shelf fills itself."
            />
          </Reveal>
        </div>
      </section>

      <section className="section-space">
        <div className="container-page space-y-8">
          <Reveal>
            <SectionHeading
              eyebrow="Featured creators"
              title="Independent studios to follow"
              description="Sellers with approved products live in the catalogue, ranked by how many listings they have published."
            />
          </Reveal>
          <Reveal delay={0.08}>
            {home && home.creators.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {home.creators.map((creator) => (
                  <CreatorCard key={creator.id} creator={creator} />
                ))}
              </div>
            ) : (
              <StoreEmptyState
                icon={Users}
                title="No featured creators yet"
                description="Creators appear here once they have at least one approved product live in the catalogue."
              />
            )}
          </Reveal>
        </div>
      </section>

      <section className="section-space border-y border-border bg-card/60">
        <div className="container-page space-y-10">
          <Reveal>
            <SectionHeading
              eyebrow="Why PixelMart"
              title="Built for calm, trustworthy downloads"
              description="Four things every buyer and seller can count on, from checkout to file delivery."
              align="center"
            />
          </Reveal>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {whyItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={index * 0.06}>
                  <article className="surface-card h-full p-6">
                    <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {item.description}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-space border-b border-border bg-secondary/30">
        <div className="container-page space-y-8">
          <Reveal>
            <SectionHeading
              eyebrow="Customer reviews"
              title="Notes from verified buyers"
              description="Real reviews left by buyers after a paid order, linked to the product they purchased."
            />
          </Reveal>
          <Reveal delay={0.08}>
            {home && home.reviews.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {home.reviews.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>
            ) : (
              <StoreEmptyState
                icon={Star}
                title="No buyer reviews yet"
                description="Verified reviews appear here as soon as buyers receive their orders and share feedback. We never publish placeholder testimonials."
                className="bg-card/70"
              />
            )}
          </Reveal>
        </div>
      </section>

      <section className="section-space">
        <div className="container-page space-y-8">
          <Reveal>
            <SectionHeading
              eyebrow="Recently added"
              title="Fresh from the studio"
              description="The newest approved products to join the catalogue, newest first."
              action={{ label: "Browse newest", href: "/explore?sort=newest" }}
            />
          </Reveal>
          <Reveal delay={0.08}>
            <ProductsOrEmpty
              products={home?.recent ?? []}
              emptyTitle="No recent products yet"
              emptyDescription="Newly approved products show up here in the order they were published."
            />
          </Reveal>
        </div>
      </section>

      <section className="section-space border-y border-border bg-card/60">
        <div className="container-page space-y-10">
          <Reveal>
            <SectionHeading
              eyebrow="How it works"
              title="From discovery to download in three steps"
              align="center"
            />
          </Reveal>
          <div className="grid gap-6 md:grid-cols-3">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <Reveal key={step.number} delay={index * 0.08}>
                  <article className="surface-card relative h-full p-6">
                    <span className="font-display text-4xl font-semibold text-brand/25">
                      {step.number}
                    </span>
                    <span className="absolute top-6 right-6 inline-flex size-10 items-center justify-center rounded-xl bg-muted text-foreground">
                      <Icon aria-hidden="true" className="size-4" />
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
            <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-10 text-primary-foreground sm:px-10 sm:py-14">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-brand/20 blur-3xl"
              />
              <div className="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
                <div className="space-y-4">
                  <p className="text-xs font-semibold tracking-[0.18em] text-[oklch(0.8_0.13_55)] uppercase">
                    Become a seller
                  </p>
                  <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                    Turn your digital craft into a storefront.
                  </h2>
                  <p className="max-w-xl text-sm leading-7 text-primary-foreground/75 sm:text-base">
                    Apply once, publish templates, kits, code or guides, and keep 90% of every
                    sale. Every listing is reviewed by a human before it goes live.
                  </p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row lg:justify-end">
                  <Button asChild size="lg" variant="brand">
                    <Link href="/become-seller">
                      Start selling
                      <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="border-primary-foreground/25 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                  >
                    <Link href="/explore">Explore products</Link>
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
