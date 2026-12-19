export default function ProductLoading() {
  return (
    <div role="status" aria-live="polite" className="container-page animate-pulse py-10">
      <span className="sr-only">Loading product details...</span>
      <div className="h-4 w-64 rounded-full bg-muted" />
      <div className="mt-8 h-3 w-24 rounded-full bg-muted" />
      <div className="mt-3 h-10 w-full max-w-2xl rounded-2xl bg-muted" />
      <div className="mt-4 h-4 w-full max-w-xl rounded-full bg-muted" />
      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_370px]">
        <div className="space-y-8">
          <div className="aspect-[16/10] w-full rounded-2xl bg-muted" />
          <div className="surface-card space-y-4 p-6">
            <div className="h-6 w-48 rounded-full bg-muted" />
            <div className="h-4 w-full rounded-full bg-muted" />
            <div className="h-4 w-5/6 rounded-full bg-muted" />
            <div className="h-4 w-2/3 rounded-full bg-muted" />
          </div>
        </div>
        <div className="space-y-5">
          <div className="surface-card space-y-4 p-6">
            <div className="h-10 w-32 rounded-xl bg-muted" />
            <div className="h-4 w-24 rounded-full bg-muted" />
            <div className="h-16 w-full rounded-2xl bg-muted" />
            <div className="h-11 w-full rounded-xl bg-muted" />
            <div className="h-24 w-full rounded-2xl bg-muted" />
          </div>
          <div className="surface-card h-56 bg-muted/40" />
        </div>
      </div>
    </div>
  );
}
