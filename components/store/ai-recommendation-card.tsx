import { ArrowRight, Bot, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CompareToggle } from "@/components/store/compare-toggle";
import { StarRating } from "@/components/store/star-rating";
import { WishlistButton } from "@/components/store/wishlist-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AiRecommendation } from "@/lib/ai-api";
import { formatMoney } from "@/lib/catalog";

type AiRecommendationCardProps = {
  recommendation: AiRecommendation;
  /** 1-based rank in the ranked results. */
  rank: number;
};

/** One ranked AI match with the model's explanation and product facts. */
export function AiRecommendationCard({
  recommendation,
  rank,
}: AiRecommendationCardProps) {
  const { product, reason, matchScore } = recommendation;
  const href = `/product/${product.slug}`;
  const effectivePrice = product.discountPrice ?? product.price;
  const hasDiscount =
    product.discountPrice !== null && product.discountPrice < product.price;
  const showScore = matchScore !== null && matchScore > 0;

  return (
    <article className="surface-card group flex h-full flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift">
      <Link href={href} className="relative block aspect-[16/10] overflow-hidden bg-muted">
        <Image
          src={product.thumbnail}
          alt={product.name}
          fill
          unoptimized
          sizes="(min-width: 1024px) 360px, (min-width: 768px) 45vw, 100vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.025]"
        />
        <Badge
          variant="brand"
          className="absolute top-3 left-3 bg-card/95 shadow-paper backdrop-blur-sm"
        >
          <Sparkles aria-hidden="true" className="size-3" />
          Match #{rank}
        </Badge>
        {showScore ? (
          <Badge variant="brand" className="absolute top-3 right-3 shadow-paper">
            {matchScore}% match
          </Badge>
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

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <StarRating rating={product.ratingAvg} count={product.ratingCount} />
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="font-display text-lg font-semibold tracking-tight text-foreground">
              {formatMoney(effectivePrice)}
            </span>
            {hasDiscount ? (
              <span className="text-xs text-muted-foreground line-through">
                {formatMoney(product.price)}
              </span>
            ) : null}
          </div>
        </div>

        <blockquote className="mt-4 rounded-xl border border-brand/15 bg-brand/5 p-3.5 text-sm leading-6 text-foreground/90">
          <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.12em] text-brand uppercase">
            <Bot aria-hidden="true" className="size-3.5" />
            Why it fits
          </p>
          {reason}
        </blockquote>

        <div className="mt-auto flex items-center gap-1.5 pt-5">
          <Button asChild variant="outline" className="min-w-0 flex-1">
            <Link href={href}>
              View details
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          </Button>
          <WishlistButton
            productId={product.id}
            productName={product.name}
            nextPath={href}
          />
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
    </article>
  );
}
