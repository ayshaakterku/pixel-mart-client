export default function Loading() {
  return (
    <div role="status" aria-live="polite" className="min-h-[70vh] px-4 py-16">
      <span className="sr-only">Loading PixelMart…</span>
      <div className="container-page animate-pulse space-y-6">
        <div className="h-3 w-32 rounded-full bg-muted" />
        <div className="h-12 w-full max-w-xl rounded-2xl bg-muted" />
        <div className="h-5 w-full max-w-md rounded-full bg-muted" />
        <div className="grid gap-5 pt-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="surface-card overflow-hidden">
              <div className="aspect-[16/10] w-full bg-muted" />
              <div className="space-y-3 p-5">
                <div className="h-3 w-20 rounded-full bg-muted" />
                <div className="h-4 w-4/5 rounded-full bg-muted" />
                <div className="h-3 w-1/3 rounded-full bg-muted" />
                <div className="flex items-center justify-between pt-2">
                  <div className="h-5 w-16 rounded-full bg-muted" />
                  <div className="h-9 w-28 rounded-xl bg-muted" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
