"use client";

import { ArrowLeft, RefreshCw, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { ProductForm } from "@/components/seller/product-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/api";
import { getMyProduct } from "@/lib/catalog-api";
import type { SellerProduct } from "@/lib/catalog";

export function EditProductView({ productId }: { productId: string }) {
  const [state, setState] = useState<{
    id: string;
    product: SellerProduct | null;
    error: string | null;
  } | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const product = await getMyProduct(productId);
        if (cancelled) return;
        setState({ id: productId, product, error: null });
      } catch (error) {
        if (cancelled) return;
        setState({
          id: productId,
          product: null,
          error: getApiErrorMessage(error, "Could not load this product."),
        });
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [productId, reloadKey]);

  const loaded = state?.id === productId ? state : null;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Seller · My products"
        title={loaded?.product ? `Edit ${loaded.product.name}` : "Edit product"}
        description="Update product details, pricing, images or the private file. Changes to a live or rejected product are sent back to admin review."
        actions={
          <Button variant="outline" asChild>
            <Link href="/dashboard/seller/products">
              <ArrowLeft className="size-4" />
              Back to My Products
            </Link>
          </Button>
        }
      />

      {!loaded ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-6">
            {[0, 1, 2].map((item) => (
              <div key={item} className="surface-card space-y-4 p-6">
                <Skeleton className="h-6 w-44" />
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            ))}
          </div>
          <div className="surface-card h-64 p-5">
            <Skeleton className="h-full w-full" />
          </div>
        </div>
      ) : loaded.error ? (
        <Alert variant="destructive">
          <ShieldAlert />
          <AlertTitle>We couldn&apos;t load this product</AlertTitle>
          <AlertDescription className="flex flex-wrap items-center gap-3">
            <span>{loaded.error}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setState(null);
                setReloadKey((value) => value + 1);
              }}
            >
              <RefreshCw className="size-3.5" />
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      ) : loaded.product ? (
        <ProductForm mode="edit" product={loaded.product} />
      ) : null}
    </div>
  );
}
