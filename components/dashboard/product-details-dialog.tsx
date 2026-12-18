"use client";

import { ExternalLink, Star } from "lucide-react";
import Image from "next/image";
import { ProductStatusBadge } from "@/components/dashboard/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  formatDate,
  formatDateTime,
  formatFileSize,
  formatMoney,
  type AdminProduct,
  type SellerProduct,
} from "@/lib/catalog";

type ProductDetailsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: SellerProduct | AdminProduct | null;
  /** Show seller info and archive metadata (admin view). */
  showSeller?: boolean;
};

function hasSeller(product: SellerProduct | AdminProduct): product is AdminProduct {
  return "seller" in product;
}

export function ProductDetailsDialog({
  open,
  onOpenChange,
  product,
  showSeller = false,
}: ProductDetailsDialogProps) {
  if (!product) return null;

  const seller = showSeller && hasSeller(product) ? product.seller : null;
  const status = "status" in product ? product.status : null;
  const rejectionReason =
    "rejectionReason" in product ? product.rejectionReason : null;
  const previews = product.previews.filter(Boolean);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="pr-8 font-display text-xl font-semibold tracking-tight">
            {product.name}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {product.category?.name ?? "Uncategorised"} · Updated {formatDate(product.updatedAt)}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-[200px_minmax(0,1fr)]">
            <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-border bg-muted">
              {product.thumbnail ? (
                <Image
                  src={product.thumbnail}
                  alt={product.name}
                  fill
                  unoptimized
                  sizes="200px"
                  className="object-cover"
                />
              ) : null}
            </div>
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {status ? <ProductStatusBadge status={status} /> : null}
                <Badge variant="secondary">{product.fileType.toUpperCase()}</Badge>
                <Badge variant="outline">{formatFileSize(product.fileSize)}</Badge>
              </div>
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="font-display text-2xl font-semibold tracking-tight">
                  {formatMoney(product.discountPrice ?? product.price)}
                </span>
                {product.discountPrice !== null ? (
                  <span className="text-sm text-muted-foreground line-through">
                    {formatMoney(product.price)}
                  </span>
                ) : null}
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {product.shortDescription}
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Star className="size-3.5 fill-current text-gold" />
                  {product.ratingCount > 0
                    ? `${product.ratingAvg.toFixed(1)} (${product.ratingCount})`
                    : "No reviews yet"}
                </span>
                <span>{product.totalSales} sales</span>
              </div>
            </div>
          </div>

          {rejectionReason && status === "rejected" ? (
            <div
              role="alert"
              className="rounded-xl border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm text-destructive"
            >
              <p className="font-semibold">Rejection reason</p>
              <p className="mt-1 leading-relaxed">{rejectionReason}</p>
            </div>
          ) : null}

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Full description
            </h3>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">
              {product.description}
            </p>
          </div>

          {previews.length > 0 ? (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Preview images
              </h3>
              <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {previews.map((url, index) => (
                  <div
                    key={`${url}-${index}`}
                    className="relative aspect-[16/10] overflow-hidden rounded-lg border border-border bg-muted"
                  >
                    <Image
                      src={url}
                      alt={`${product.name} preview ${index + 1}`}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 50vw, 200px"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {product.tags.length > 0 ? (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Tags
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {product.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          ) : null}

          <dl className="grid gap-4 rounded-xl border border-border bg-muted/35 p-4 text-sm sm:grid-cols-2">
            {seller ? (
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Seller
                </dt>
                <dd className="mt-1">
                  <p className="font-medium">{seller.name}</p>
                  <p className="text-xs text-muted-foreground">{seller.email}</p>
                </dd>
              </div>
            ) : null}
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Created
              </dt>
              <dd className="mt-1">{formatDateTime(product.createdAt)}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Last updated
              </dt>
              <dd className="mt-1">{formatDateTime(product.updatedAt)}</dd>
            </div>
            {"reviewedAt" in product ? (
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Last moderated
                </dt>
                <dd className="mt-1">
                  {product.reviewedAt ? formatDateTime(product.reviewedAt) : "Not reviewed yet"}
                </dd>
              </div>
            ) : null}
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Private file
              </dt>
              <dd className="mt-1">
                {product.fileType.toUpperCase()} · {formatFileSize(product.fileSize)}
              </dd>
            </div>
          </dl>
        </div>

        <DialogFooter>
          {status === "approved" ? (
            <Button variant="outline" asChild>
              <a
                href={`/explore?q=${encodeURIComponent(product.name)}`}
                target="_blank"
                rel="noreferrer noopener"
              >
                Find in storefront
                <ExternalLink className="size-4" />
              </a>
            </Button>
          ) : null}
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
