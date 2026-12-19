import { ArrowLeft, PackageOpen, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/store/product-card";
import { StoreEmptyState } from "@/components/store/store-empty-state";
import { UserAvatar } from "@/components/store/user-avatar";
import { Button } from "@/components/ui/button";
import { formatDate, type PublicCreatorProfile } from "@/lib/catalog";
import { getPublicCreator, PublicApiError } from "@/lib/public-api";

export const dynamic = "force-dynamic";

type CreatorPageProps = {
  params: Promise<{ id: string }>;
};

function decodeId(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export async function generateMetadata({ params }: CreatorPageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const { creator } = await getPublicCreator(decodeId(id));
    return {
      title: `${creator.name} — Creator storefront`,
      description:
        creator.bio ??
        `Browse ${creator.publishedCount} approved digital products from ${creator.name} on PixelMart.`,
    };
  } catch {
    return { title: "Creator storefront" };
  }
}

export default async function CreatorProfilePage({ params }: CreatorPageProps) {
  const { id } = await params;

  let profile: PublicCreatorProfile;
  try {
    profile = await getPublicCreator(decodeId(id));
  } catch (error) {
    if (error instanceof PublicApiError && error.status === 404) notFound();
    throw error;
  }

  const { creator, products } = profile;

  return (
    <div className="pb-16 md:pb-24">
      <section className="relative overflow-hidden border-b border-border">
        <div
          aria-hidden="true"
          className="paper-grid pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]"
        />
        <div className="container-page relative py-10 md:py-14">
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to Explore
          </Link>

          <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-center">
            <UserAvatar
              name={creator.name}
              image={creator.image}
              className="size-24 text-2xl shadow-paper sm:size-28 sm:text-3xl"
            />
            <div className="min-w-0 flex-1">
              <p className="eyebrow">Creator storefront</p>
              <h1 className="page-title mt-2">{creator.name}</h1>
              <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
                {creator.bio ||
                  "Independent creator publishing approved digital products on PixelMart."}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 font-medium text-brand">
                  <Sparkles aria-hidden="true" className="size-4" />
                  {creator.publishedCount} published{" "}
                  {creator.publishedCount === 1 ? "product" : "products"}
                </span>
                <span>Joined {formatDate(creator.joinedAt)}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page space-y-8 py-10 md:py-14">
        <div>
          <p className="eyebrow">Approved listings</p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            Products by {creator.name}
          </h2>
        </div>

        {products.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <StoreEmptyState
            icon={PackageOpen}
            title="No published products yet"
            description="This creator doesn't have any approved listings right now. Check back soon or browse other products in Explore."
            action={
              <Button asChild>
                <Link href="/explore">Explore products</Link>
              </Button>
            }
          />
        )}
      </section>
    </div>
  );
}
