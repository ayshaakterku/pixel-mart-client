import { ProductGridSkeleton } from "@/components/store/product-card-skeleton";

export default function CreatorLoading() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Loading creator storefront...</span>
      <section className="border-b border-border">
        <div className="container-page animate-pulse py-10 md:py-14">
          <div className="h-4 w-32 rounded-full bg-muted" />
          <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="size-24 rounded-full bg-muted sm:size-28" />
            <div className="flex-1 space-y-3">
              <div className="h-3 w-28 rounded-full bg-muted" />
              <div className="h-9 w-64 max-w-full rounded-2xl bg-muted" />
              <div className="h-4 w-full max-w-lg rounded-full bg-muted" />
              <div className="h-4 w-52 rounded-full bg-muted" />
            </div>
          </div>
        </div>
      </section>
      <div className="container-page space-y-6 py-10 md:py-14">
        <div className="h-7 w-56 animate-pulse rounded-full bg-muted" />
        <ProductGridSkeleton count={8} />
      </div>
    </div>
  );
}
