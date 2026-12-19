"use client";

import {
  AlertTriangle,
  Loader2,
  LockKeyhole,
  PackageSearch,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { Reveal } from "@/components/motion/reveal";
import { AiRecommendationCard } from "@/components/store/ai-recommendation-card";
import { StoreEmptyState } from "@/components/store/store-empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getAiRecommendations, type AiRecommendResponse } from "@/lib/ai-api";
import { getApiErrorMessage } from "@/lib/api";

const MIN_QUERY_LENGTH = 5;
const MAX_QUERY_LENGTH = 400;

const examplePrompts = [
  "A minimal portfolio template for a photographer",
  "Figma UI kit for a booking app",
  "Pitch deck template with warm editorial colours",
  "An e-book about learning UI design",
];

/**
 * AI product finder backed by the Express endpoint. The server shortlists
 * approved MongoDB products and asks the LLM to rank them; the browser only
 * ever talks to our API, never to the model provider.
 */
export function AiFinder() {
  const headingId = useId();
  const inputId = useId();
  const hintId = useId();
  const errorId = useId();

  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AiRecommendResponse | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const requestIdRef = useRef(0);

  useEffect(
    () => () => {
      requestIdRef.current += 1;
    },
    [],
  );

  async function runSearch(raw: string) {
    const trimmed = raw.trim();
    if (trimmed.length < MIN_QUERY_LENGTH) {
      setValidationError(
        `Please describe what you need in at least ${MIN_QUERY_LENGTH} characters.`,
      );
      return;
    }

    setValidationError(null);
    setError(null);
    setResult(null);
    setSubmittedQuery(trimmed);
    setLoading(true);

    const requestId = ++requestIdRef.current;
    try {
      const data = await getAiRecommendations(trimmed);
      if (requestIdRef.current !== requestId) return;
      setResult(data);
    } catch (caught) {
      if (requestIdRef.current !== requestId) return;
      setError(
        getApiErrorMessage(
          caught,
          "The AI Finder couldn't complete that request. Please try again.",
        ),
      );
    } finally {
      if (requestIdRef.current === requestId) setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    void runSearch(query);
  }

  function handleExample(prompt: string) {
    if (loading) return;
    setQuery(prompt);
    setValidationError(null);
    void runSearch(prompt);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      if (!loading) event.currentTarget.form?.requestSubmit();
    }
  }

  function handleRetry() {
    if (loading || !submittedQuery) return;
    void runSearch(submittedQuery);
  }

  return (
    <section
      aria-labelledby={headingId}
      className="surface-card relative overflow-hidden p-6 sm:p-8"
    >
      <div
        aria-hidden="true"
        className="paper-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_right,black,transparent_70%)]"
      />

      <div className="relative grid gap-6 lg:grid-cols-[1fr_1.15fr] lg:items-start">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="eyebrow">AI Finder</span>
            <Badge variant="brand">
              <Sparkles aria-hidden="true" className="size-3" />
              Ranked from live listings
            </Badge>
          </div>
          <h2
            id={headingId}
            className="font-display text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            Describe the asset you need in plain words.
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Tell the AI Finder what you&apos;re building. It shortlists approved PixelMart
            products from the live catalogue, ranks the best fits and explains why each one
            suits your project.
          </p>
          <p className="flex items-start gap-2 text-xs leading-5 text-muted-foreground">
            <LockKeyhole aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
            Runs on PixelMart&apos;s server with rate limiting. The AI provider key never
            reaches your browser.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3" noValidate>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label htmlFor={inputId}>What are you building?</Label>
            <span id={hintId} className="text-[11px] text-muted-foreground">
              {query.length}/{MAX_QUERY_LENGTH} characters
            </span>
          </div>
          <Textarea
            ref={textareaRef}
            id={inputId}
            rows={3}
            value={query}
            maxLength={MAX_QUERY_LENGTH}
            placeholder="Example: a warm editorial portfolio template for a photographer, with Figma files and a CMS-ready layout..."
            onChange={(event) => {
              setQuery(event.target.value);
              if (validationError) setValidationError(null);
            }}
            onKeyDown={handleKeyDown}
            aria-invalid={validationError ? "true" : undefined}
            aria-describedby={validationError ? errorId : hintId}
            disabled={loading}
            className="min-h-24 resize-y bg-background/80"
          />
          {validationError ? (
            <p id={errorId} role="alert" className="text-xs text-destructive">
              {validationError}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2" aria-label="Example requests">
            {examplePrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={loading}
                onClick={() => handleExample(prompt)}
                className="rounded-full border border-border bg-card px-2.5 py-1 text-left text-[11px] text-muted-foreground transition-colors hover:border-brand/40 hover:text-brand focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
              >
                {prompt}
              </button>
            ))}
          </div>

          <Button type="submit" size="lg" disabled={loading} className="w-full">
            {loading ? (
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
            ) : (
              <Sparkles aria-hidden="true" className="size-4" />
            )}
            {loading ? "Finding matches…" : "Find matching products"}
          </Button>
          <p className="text-[11px] text-muted-foreground">
            Press Ctrl/⌘ + Enter to search. Only approved products are recommended.
          </p>
        </form>
      </div>

      <div className="relative">
        {loading ? (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-background/60 px-6 py-10 text-center"
          >
            <Loader2 aria-hidden="true" className="size-6 animate-spin text-brand" />
            <p className="text-sm font-medium text-foreground">
              Shortlisting approved products and ranking the best fits…
            </p>
            <p className="text-xs text-muted-foreground">
              This usually takes a few seconds.
            </p>
          </div>
        ) : null}

        {!loading && error ? (
          <div
            role="alert"
            className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
                <AlertTriangle aria-hidden="true" className="size-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  We couldn&apos;t find matches right now.
                </p>
                <p className="mt-0.5 text-sm leading-6 text-muted-foreground">
                  {error}
                </p>
              </div>
            </div>
            {submittedQuery ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleRetry}
                className="shrink-0"
              >
                <RotateCcw aria-hidden="true" className="size-3.5" />
                Try again
              </Button>
            ) : null}
          </div>
        ) : null}

        {!loading && !error && result ? (
          <div className="mt-6 space-y-4" aria-live="polite">
            <div className="flex flex-col gap-2 border-t border-border pt-5 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
              <div className="min-w-0">
                <h3 className="font-display text-xl leading-snug font-semibold tracking-tight break-words">
                  Best matches for &ldquo;{result.query}&rdquo;
                </h3>
                {result.summary ? (
                  <p className="mt-1 max-w-3xl text-sm leading-6 text-muted-foreground">
                    {result.summary}
                  </p>
                ) : null}
              </div>
              <p className="shrink-0 text-xs leading-5 text-muted-foreground">
                {result.shortlistSize > 0
                  ? `Ranked from ${result.shortlistSize} approved ${
                      result.shortlistSize === 1 ? "product" : "products"
                    } by AI`
                  : "No approved products to rank yet"}
              </p>
            </div>

            {result.recommendations.length > 0 ? (
              <Reveal
                key={result.query}
                className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
              >
                {result.recommendations.map((recommendation, index) => (
                  <AiRecommendationCard
                    key={recommendation.product.id}
                    recommendation={recommendation}
                    rank={index + 1}
                  />
                ))}
              </Reveal>
            ) : (
              <StoreEmptyState
                icon={PackageSearch}
                title="No strong match for that request"
                description={
                  result.summary ??
                  "Try describing the asset type, style, software or what the project needs in a different way, or search Explore directly."
                }
                action={
                  <div className="flex flex-wrap justify-center gap-2">
                    <Button asChild variant="outline">
                      <Link href={`/explore?q=${encodeURIComponent(result.query)}`}>
                        Search Explore instead
                      </Link>
                    </Button>
                  </div>
                }
                className="bg-background/70"
              />
            )}
          </div>
        ) : null}
      </div>
    </section>
  );
}
