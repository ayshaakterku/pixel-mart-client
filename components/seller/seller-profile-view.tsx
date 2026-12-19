"use client";

import { ExternalLink, Mail, Phone, Store } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/dashboard/empty-state";
import { LoadError } from "@/components/dashboard/feedback";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { ProfileForm } from "@/components/profile/profile-form";
import { useAuth } from "@/components/providers/auth-provider";
import { ProductCard } from "@/components/store/product-card";
import { UserAvatar } from "@/components/store/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/api";
import { formatDate, type PublicCreatorProfile } from "@/lib/catalog";
import { getPublicCreator } from "@/lib/public-api";

export function SellerProfileView() {
  const { user } = useAuth();
  const userId = user?.id ?? "";
  const profileKey = `${user?.name ?? ""}|${user?.image ?? ""}|${user?.bio ?? ""}`;

  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState<{
    key: string;
    profile: PublicCreatorProfile;
  } | null>(null);
  const [errorState, setErrorState] = useState<{ key: string; message: string } | null>(null);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    const key = `${userId}|${profileKey}|${reloadKey}`;

    getPublicCreator(userId)
      .then((profile) => {
        if (cancelled) return;
        setResult({ key, profile });
        setErrorState(null);
      })
      .catch((error) => {
        if (cancelled) return;
        setErrorState({
          key,
          message: getApiErrorMessage(error, "Could not load your public storefront preview."),
        });
      });

    return () => {
      cancelled = true;
    };
  }, [userId, profileKey, reloadKey]);

  if (!user) return null;

  const queryKey = `${userId}|${profileKey}|${reloadKey}`;
  const isCurrent = result?.key === queryKey;
  const isError = errorState?.key === queryKey;
  const loading = !isCurrent && !isError;
  const profile = isCurrent ? result?.profile : undefined;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Seller"
        title="Profile"
        description="Manage the photo, bio and contact details buyers see, and preview how your public creator storefront lists your approved products."
        actions={
          <Button variant="outline" asChild>
            <Link href={`/creators/${user.id}`} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="size-4" />
              Public storefront
            </Link>
          </Button>
        }
      />

      <ProfileForm />

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="eyebrow">Storefront preview</p>
            <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight">
              Your public creator profile
            </h2>
          </div>
          <Badge variant="brand">
            <Store className="size-3" />
            Approved listings only
          </Badge>
        </div>

        {isError ? (
          <div className="surface-card">
            <LoadError
              message={errorState?.message ?? "Could not load your storefront preview."}
              onRetry={() => {
                setErrorState(null);
                setReloadKey((value) => value + 1);
              }}
            />
          </div>
        ) : loading || !profile ? (
          <div className="space-y-4">
            <div className="surface-card flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
              <Skeleton className="size-20 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2.5">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-full max-w-lg" />
                <Skeleton className="h-3 w-40" />
              </div>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2].map((item) => (
                <div key={item} className="surface-card space-y-3 p-4">
                  <Skeleton className="aspect-[16/10] w-full rounded-xl" />
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="surface-card flex flex-col gap-5 p-6 sm:flex-row sm:items-start">
              <UserAvatar
                name={profile.creator.name}
                image={profile.creator.image}
                className="size-20 text-2xl"
              />
              <div className="min-w-0 flex-1 space-y-3">
                <div>
                  <h3 className="font-display text-xl font-semibold tracking-tight">
                    {profile.creator.name}
                  </h3>
                  <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                    {profile.creator.bio ||
                      "Add a bio in the form above so buyers know who you are and what you create."}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
                  <span className="font-medium text-brand">
                    {profile.creator.publishedCount} published{" "}
                    {profile.creator.publishedCount === 1 ? "product" : "products"}
                  </span>
                  <span>Joined {formatDate(profile.creator.joinedAt)}</span>
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-1.5 border-t border-border pt-3 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail aria-hidden="true" className="size-3.5" />
                    {user.email}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Phone aria-hidden="true" className="size-3.5" />
                    {user.phone || "No phone added"}
                  </span>
                </div>
              </div>
              <Button variant="outline" size="sm" asChild className="shrink-0">
                <Link href={`/creators/${user.id}`} target="_blank" rel="noopener noreferrer">
                  Open profile
                  <ExternalLink className="size-3.5" />
                </Link>
              </Button>
            </div>

            {profile.products.length === 0 ? (
              <div className="surface-card">
                <EmptyState
                  icon={Store}
                  title="No approved listings yet"
                  description="Only products approved by an admin appear on your public storefront. Submit a product to get it in front of buyers."
                  action={
                    <Button asChild>
                      <Link href="/dashboard/seller/products/add">Add a product</Link>
                    </Button>
                  }
                />
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {profile.products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
