import { Bot, LockKeyhole, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const examplePrompts = [
  "A minimal portfolio template for a photographer",
  "Figma UI kit for a booking app",
  "Pitch deck template with warm editorial colours",
];

/** Placeholder for the AI product finder that is wired up with a server-only LLM later. */
export function AiFinderPreview() {
  return (
    <div className="surface-card relative overflow-hidden p-6 sm:p-8">
      <div
        aria-hidden="true"
        className="paper-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_right,black,transparent_70%)]"
      />
      <div className="relative grid gap-6 lg:grid-cols-[1fr_1.15fr] lg:items-center">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="eyebrow">AI Finder</span>
            <Badge variant="brand">
              <Sparkles aria-hidden="true" className="size-3" />
              Coming soon
            </Badge>
          </div>
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            Describe the asset you need in plain words.
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Soon you&apos;ll be able to describe a project and get a shortlist of approved
            PixelMart products, ranked with a clear reason for each match. For now, use the
            search and filters in Explore to narrow the catalogue.
          </p>
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <LockKeyhole aria-hidden="true" className="size-3.5" />
            Recommendations will run on the server with a rate-limited LLM key.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-background/70 p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <Bot aria-hidden="true" className="size-4 text-brand" />
            What are you building?
          </div>
          <div
            aria-disabled="true"
            className="mt-3 min-h-24 rounded-xl border border-dashed border-border bg-card p-3.5 text-sm leading-relaxed text-muted-foreground"
          >
            Example: &ldquo;{examplePrompts[0]}&rdquo;
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {examplePrompts.map((prompt) => (
              <span
                key={prompt}
                className="rounded-full border border-border bg-card px-2.5 py-1 text-[11px] text-muted-foreground"
              >
                {prompt}
              </span>
            ))}
          </div>
          <button
            type="button"
            disabled
            className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary/80 px-4 text-sm font-medium text-primary-foreground opacity-70"
          >
            <Sparkles aria-hidden="true" className="size-4" />
            Find matching products
          </button>
        </div>
      </div>
    </div>
  );
}
