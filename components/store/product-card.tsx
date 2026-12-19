import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CompareToggle } from "@/components/store/compare-toggle";
import { StarRating } from "@/components/store/star-rating";
import { WishlistButton } from "@/components/store/wishlist-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatMoney, type PublicProduct } from "@/lib/catalog";

type ProductCardProps = {
  product: PublicProduct;
  /** Optional extra label rendered over the thumbnail, e.g. a rank number. */
  rank?: number;
};

export function ProductCard({ product, rank }: ProductCardProps) {
  const effectivePrice = product.discountPrice ?? product.price;
  const hasDiscount = product.discountPrice !== null && product.discountPrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.discountPrice!) / product.price) * 100)
    : 0;
  const href = `/product/${product.slug}`;

  return (
    <article className="surface-card group flex h-full flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift">
      <Link href={href} className="relative block aspect-[16/10] overflow-hidden bg-muted">
        <Image
          src={product.thumbnail}
          alt={product.name}
          fill
          unoptimized
          sizes="(min-width: 1280px) 300px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.025]"
        />
        {hasDiscount ? (
          <Badge variant="brand" className="absolute top-3 left-3 shadow-paper">
            -{discountPercent}%
          </Badge>
        ) : null}
        {rank ? (
          <span className="absolute top-3 right-3 inline-flex size-8 items-center justify-center rounded-full bg-primary/90 font-display text-sm font-semibold text-primary-foreground">
            {rank}
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="eyebrow line-clamp-1 text-[0.6875rem]">
            {product.category?.name ?? "Digital asset"}
          </span>
          <span className="shrink-0 text-xs text-muted-foreground">
            {product.fileType.toUpperCase()}
          </span>
        </div>

        <h3 className="mt-2 line-clamp-2 text-lg leading-snug font-semibold text-foreground">
          <Link href={href} className="transition-colors hover:text-brand">
            {product.name}
          </Link>
        </h3>

        <p className="mt-1.5 line-clamp-1 text-sm text-muted-foreground">
          by {product.seller?.name ?? "PixelMart Creator"}
        </p>

        <div className="mt-3">
          <StarRating rating={product.ratingAvg} count={product.ratingCount} />
        </div>

        <div className="mt-auto pt-5">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="font-display text-xl font-semibold tracking-tight text-foreground">
              {formatMoney(effectivePrice)}
            </span>
            {hasDiscount ? (
              <span className="text-sm text-muted-foreground line-through">
                {formatMoney(product.price)}
              </span>
            ) : null}
          </div>

          <div className="mt-4 flex items-center gap-1.5">
            <Button asChild variant="outline" className="min-w-0 flex-1">
              <Link href={href}>
                View details
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </Button>
            <WishlistButton productId={product.id} productName={product.name} />
            <CompareToggle
              product={{
                id: product.id,
                name: product.name,
                slug: product.slug,
                thumbnail: product.thumbnail,
              }}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
