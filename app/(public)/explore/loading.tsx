import { ProductGridSkeleton } from "@/components/store/product-card-skeleton";

export default function ExploreLoading() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Loading approved products...</span>
      <section className="border-b border-border">
        <div className="container-page animate-pulse space-y-4 py-12 md:py-16">
          <div className="h-3 w-28 rounded-full bg-muted" />
          <div className="h-10 w-full max-w-2xl rounded-2xl bg-muted" />
          <div className="h-4 w-full max-w-xl rounded-full bg-muted" />
          <div className="h-11 w-full max-w-2xl rounded-xl bg-muted" />
        </div>
      </section>
      <div className="container-page space-y-6 py-10 md:py-14">
        <div className="surface-card h-40 animate-pulse bg-muted/40" />
        <div className="h-4 w-48 rounded-full bg-muted" />
        <ProductGridSkeleton count={8} />
      </div>
    </div>
  );
}
