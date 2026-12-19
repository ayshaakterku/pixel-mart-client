import {
  Calendar,
  ChevronRight,
  Download,
  FileArchive,
  HardDrive,
  MessageSquare,
  ShieldCheck,
  Store,
  Tag,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductGallery } from "@/components/store/product-gallery";
import { ProductPurchaseActions } from "@/components/store/product-purchase-actions";
import { CompareToggle } from "@/components/store/compare-toggle";
import { WishlistButton } from "@/components/store/wishlist-button";
import { ReviewCallout } from "@/components/store/review-callout";
import { StarRating } from "@/components/store/star-rating";
import { StoreEmptyState } from "@/components/store/store-empty-state";
import { UserAvatar } from "@/components/store/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  formatDate,
  formatFileSize,
  formatMoney,
  type PublicProduct,
  type PublicReview,
} from "@/lib/catalog";
import {
  getPublicProduct,
  getPublicProductReviews,
  PublicApiError,
} from "@/lib/public-api";

export const dynamic = "force-dynamic";

type ProductPageProps = {
  params: Promise<{ idOrSlug: string }>;
};

function decodeIdentifier(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { idOrSlug } = await params;
  try {
    const product = await getPublicProduct(decodeIdentifier(idOrSlug));
    return {
      title: product.name,
      description: product.shortDescription,
      openGraph: {
        title: product.name,
        description: product.shortDescription,
        images: product.thumbnail ? [{ url: product.thumbnail }] : undefined,
      },
    };
  } catch {
    return { title: "Product details" };
  }
}

function ReviewCard({ review }: { review: PublicReview }) {
  const reviewerName = review.buyer?.name ?? "PixelMart Buyer";
  return (
    <article className="surface-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <UserAvatar name={reviewerName} image={review.buyer?.image} className="size-10" />
          <div>
            <p className="text-sm font-semibold text-foreground">{reviewerName}</p>
            <p className="text-xs text-muted-foreground">
              Verified buyer &middot; {formatDate(review.createdAt)}
            </p>
          </div>
        </div>
        <StarRating rating={review.rating} size="sm" />
      </div>
      <p className="mt-4 text-sm leading-7 whitespace-pre-line text-foreground/90">
        {review.comment}
      </p>
    </article>
  );
}

function DetailRow({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Tag;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 py-2.5">
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <dt className="w-28 shrink-0 text-sm text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-sm font-medium text-foreground">{children}</dd>
    </div>
  );
}

export default async function ProductDetailsPage({ params }: ProductPageProps) {
  const { idOrSlug: raw } = await params;
  const idOrSlug = decodeIdentifier(raw);

  let product: PublicProduct;
  try {
    product = await getPublicProduct(idOrSlug);
  } catch (error) {
    if (error instanceof PublicApiError && error.status === 404) notFound();
    throw error;
  }

  let reviews: PublicReview[] = [];
  let reviewTotal = 0;
  try {
    const result = await getPublicProductReviews(product.id, { page: 1, limit: 20 });
    reviews = result.items;
    reviewTotal = result.meta.total;
  } catch {
    reviews = [];
    reviewTotal = product.ratingCount;
  }

  const effectivePrice = product.discountPrice ?? product.price;
  const hasDiscount = product.discountPrice !== null && product.discountPrice < product.price;
  const discountAmount = hasDiscount ? product.price - product.discountPrice! : 0;
  const productPath = `/product/${product.slug}`;
  const seller = product.seller;
  const category = product.category;

  return (
    <div className="pb-16 md:pb-24">
      <div className="border-b border-border bg-card/50">
        <div className="container-page py-5">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground"
          >
            <Link href="/" className="underline-offset-4 transition-colors hover:text-foreground hover:underline">
              Home
            </Link>
            <ChevronRight aria-hidden="true" className="size-3.5" />
            <Link
              href="/explore"
              className="underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              Explore
            </Link>
            {category ? (
              <>
                <ChevronRight aria-hidden="true" className="size-3.5" />
                <Link
                  href={`/explore?category=${encodeURIComponent(category.slug)}`}
                  className="underline-offset-4 transition-colors hover:text-foreground hover:underline"
                >
                  {category.name}
                </Link>
              </>
            ) : null}
            <ChevronRight aria-hidden="true" className="size-3.5" />
            <span className="max-w-[220px] truncate text-foreground sm:max-w-md" aria-current="page">
              {product.name}
            </span>
          </nav>
        </div>
      </div>

      <header className="container-page pt-8 pb-6 md:pt-10">
        <div className="flex flex-wrap items-center gap-2">
          {category ? (
            <Link
              href={`/explore?category=${encodeURIComponent(category.slug)}`}
              className="eyebrow transition-colors hover:text-foreground"
            >
              {category.name}
            </Link>
          ) : (
            <span className="eyebrow">Digital asset</span>
          )}
          {hasDiscount ? <Badge variant="brand">On sale</Badge> : null}
        </div>
        <h1 className="page-title mt-3 max-w-4xl">{product.name}</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-muted-foreground">
          {product.shortDescription}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
          <a href="#reviews" className="inline-flex items-center gap-2 transition-colors hover:text-foreground">
            <StarRating rating={product.ratingAvg} count={product.ratingCount} />
          </a>
          <span>{product.totalSales} sold</span>
          <span>Updated {formatDate(product.updatedAt)}</span>
        </div>
      </header>

      <div className="container-page grid gap-8 lg:grid-cols-[minmax(0,1fr)_370px] lg:items-start lg:gap-10">
        <div className="min-w-0 space-y-10">
          <ProductGallery
            key={product.id}
            name={product.name}
            thumbnail={product.thumbnail}
            previews={product.previews}
          />

          <section aria-labelledby="about-product" className="surface-card p-6 sm:p-8">
            <h2 id="about-product" className="font-display text-2xl font-semibold tracking-tight">
              About this product
            </h2>
            <p className="mt-4 text-base leading-7 whitespace-pre-line text-muted-foreground">
              {product.description}
            </p>

            {product.tags.length > 0 ? (
              <div className="mt-6 border-t border-border pt-5">
                <h3 className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  <Tag aria-hidden="true" className="size-3.5" />
                  Tags
                </h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {product.tags.map((tag) => (
                    <li key={tag}>
                      <Link
                        href={`/explore?q=${encodeURIComponent(tag)}`}
                        className="inline-flex rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground transition-colors hover:border-brand/40 hover:text-brand"
                      >
                        #{tag}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>

          <section id="reviews" aria-labelledby="reviews-heading" className="scroll-mt-24 space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow">Verified reviews</p>
                <h2
                  id="reviews-heading"
                  className="mt-2 font-display text-3xl font-semibold tracking-tight"
                >
                  What buyers say
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <StarRating rating={product.ratingAvg} size="lg" showValue />
                <span className="text-sm text-muted-foreground">
                  {reviewTotal} verified {reviewTotal === 1 ? "review" : "reviews"}
                </span>
              </div>
            </div>

            <ReviewCallout productId={product.id} productPath={productPath} />

            {reviews.length > 0 ? (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>
            ) : (
              <StoreEmptyState
                icon={MessageSquare}
                title="No verified reviews yet"
                description="Reviews are shown here only after buyers complete a paid order for this product. Be the first to share what you built with it."
              />
            )}
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24">
          <section aria-label="Purchase options" className="surface-card p-6">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-display text-4xl font-semibold tracking-tight text-foreground">
                {formatMoney(effectivePrice)}
              </span>
              {hasDiscount ? (
                <>
                  <span className="text-lg text-muted-foreground line-through">
                    {formatMoney(product.price)}
                  </span>
                  <Badge variant="brand">Save {formatMoney(discountAmount)}</Badge>
                </>
              ) : null}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">One-time purchase &middot; USD</p>

            <div className="mt-4 flex items-center gap-2">
              <StarRating rating={product.ratingAvg} count={product.ratingCount} />
            </div>

            <div className="mt-5 rounded-2xl border border-border bg-background/70 p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                <Store aria-hidden="true" className="size-3.5" />
                Sold by
              </p>
              {seller ? (
                <Link
                  href={`/creators/${seller.id}`}
                  className="mt-2.5 flex items-center gap-3 rounded-xl p-1.5 -m-1.5 transition-colors hover:bg-muted"
                >
                  <UserAvatar name={seller.name} image={seller.image} className="size-10" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-foreground">
                      {seller.name}
                    </span>
                    <span className="block text-xs text-brand">View public storefront</span>
                  </span>
                  <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
                </Link>
              ) : (
                <p className="mt-2 text-sm font-semibold">PixelMart Creator</p>
              )}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-border bg-card px-3 py-2.5">
                <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <FileArchive aria-hidden="true" className="size-3.5" />
                  File type
                </p>
                <p className="mt-1 text-sm font-semibold uppercase">{product.fileType}</p>
              </div>
              <div className="rounded-xl border border-border bg-card px-3 py-2.5">
                <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <HardDrive aria-hidden="true" className="size-3.5" />
                  File size
                </p>
                <p className="mt-1 text-sm font-semibold">{formatFileSize(product.fileSize)}</p>
              </div>
            </div>

            <div className="mt-5">
              <ProductPurchaseActions
                product={{
                  id: product.id,
                  slug: product.slug,
                  name: product.name,
                  price: product.price,
                  discountPrice: product.discountPrice,
                  thumbnail: product.thumbnail,
                  sellerName: seller?.name ?? null,
                }}
              />
              <div className="mt-3 grid grid-cols-2 gap-2">
                <WishlistButton
                  productId={product.id}
                  productName={product.name}
                  nextPath={productPath}
                  showLabel
                  className="w-full"
                />
                <CompareToggle
                  product={{
                    id: product.id,
                    name: product.name,
                    slug: product.slug,
                    thumbnail: product.thumbnail,
                  }}
                  showLabel
                  className="w-full"
                />
              </div>
            </div>

            <div className="mt-5 rounded-2xl bg-secondary/60 p-4">
              <p className="text-sm font-semibold text-foreground">Order summary</p>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd className="font-medium">{formatMoney(product.price)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Discount</dt>
                  <dd className={hasDiscount ? "font-medium text-moss" : "font-medium"}>
                    {hasDiscount ? `-${formatMoney(discountAmount)}` : formatMoney(0)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-border pt-2">
                  <dt className="font-semibold text-foreground">Final amount</dt>
                  <dd className="font-display text-xl font-semibold tracking-tight">
                    {formatMoney(effectivePrice)}
                  </dd>
                </div>
              </dl>
            </div>

            <ul className="mt-5 space-y-2 text-xs leading-5 text-muted-foreground">
              <li className="flex items-start gap-2">
                <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-moss" />
                Secure Stripe Checkout. Card details never touch PixelMart servers.
              </li>
              <li className="flex items-start gap-2">
                <Download aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-moss" />
                Instant download with a short-lived signed link after payment.
              </li>
            </ul>
          </section>

          <section aria-labelledby="product-details-heading" className="surface-card p-6">
            <h2
              id="product-details-heading"
              className="text-sm font-semibold tracking-[0.12em] text-muted-foreground uppercase"
            >
              Product details
            </h2>
            <dl className="mt-2 divide-y divide-border">
              <DetailRow icon={Store} label="Category">
                {category ? (
                  <Link
                    href={`/explore?category=${encodeURIComponent(category.slug)}`}
                    className="text-brand underline-offset-4 hover:underline"
                  >
                    {category.name}
                  </Link>
                ) : (
                  "Digital asset"
                )}
              </DetailRow>
              <DetailRow icon={FileArchive} label="File type">
                {product.fileType.toUpperCase()}
              </DetailRow>
              <DetailRow icon={HardDrive} label="File size">
                {formatFileSize(product.fileSize)}
              </DetailRow>
              <DetailRow icon={Calendar} label="Last updated">
                {formatDate(product.updatedAt)}
              </DetailRow>
              <DetailRow icon={ShieldCheck} label="Sales">
                {product.totalSales} {product.totalSales === 1 ? "purchase" : "purchases"}
              </DetailRow>
            </dl>
          </section>

          <Button asChild variant="ghost" className="w-full">
            <Link href="/explore">Back to Explore</Link>
          </Button>
        </aside>
      </div>
    </div>
  );
}
