"use client";

import { Loader2, Star } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getApiErrorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";

export type ReviewFormValues = {
  rating: number;
  comment: string;
};

type ReviewFormProps = {
  initialRating?: number;
  initialComment?: string;
  submitLabel?: string;
  onSubmit: (values: ReviewFormValues) => Promise<void>;
  onCancel?: () => void;
};

/**
 * Star rating + comment form shared by the product page review panel and the
 * buyer dashboard. Server rules (paid order, one per product) are enforced by
 * the Express review endpoints; the form only adds friendly client checks.
 */
export function ReviewForm({
  initialRating = 0,
  initialComment = "",
  submitLabel = "Publish review",
  onSubmit,
  onCancel,
}: ReviewFormProps) {
  const [rating, setRating] = useState(initialRating);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState(initialComment);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const inputId = useId();
  const errorId = `${inputId}-error`;
  const activeRating = hovered || rating;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = comment.trim();

    if (rating < 1 || rating > 5) {
      setError("Choose a star rating from 1 to 5.");
      return;
    }
    if (trimmed.length < 10) {
      setError("Review must be at least 10 characters.");
      return;
    }
    if (trimmed.length > 1000) {
      setError("Review must be at most 1000 characters.");
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({ rating, comment: trimmed });
    } catch (submitError) {
      setError(getApiErrorMessage(submitError, "Could not save your review."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4" noValidate>
      <div>
        <p className="text-sm font-medium text-foreground" id={`${inputId}-rating-label`}>
          Your rating
        </p>
        <div
          role="radiogroup"
          aria-labelledby={`${inputId}-rating-label`}
          className="mt-2 flex flex-wrap items-center gap-2"
          onMouseLeave={() => setHovered(0)}
        >
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={rating === value}
              aria-label={`${value} star${value === 1 ? "" : "s"}`}
              disabled={submitting}
              onClick={() => {
                setRating(value);
                setError(null);
              }}
              onMouseEnter={() => setHovered(value)}
              onFocus={() => setHovered(value)}
              onBlur={() => setHovered(0)}
              className={cn(
                "inline-flex size-9 items-center justify-center rounded-lg border border-border bg-card transition-colors outline-none",
                "hover:border-gold focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                value <= activeRating && "border-gold/70 bg-gold/15",
              )}
            >
              <Star
                aria-hidden="true"
                className={cn(
                  "size-5 transition-colors",
                  value <= activeRating
                    ? "fill-gold text-gold"
                    : "text-muted-foreground/50",
                )}
              />
            </button>
          ))}
          <span className="ml-1 text-sm text-muted-foreground" aria-live="polite">
            {rating > 0 ? `${rating} of 5` : "Select a rating"}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor={inputId}>Your review</Label>
        <Textarea
          id={inputId}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder="What did you build with it? Share how the files, structure and quality held up."
          rows={5}
          maxLength={1000}
          disabled={submitting}
          aria-invalid={error !== null}
          aria-describedby={error ? errorId : `${inputId}-hint`}
        />
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span id={`${inputId}-hint`}>Between 10 and 1000 characters.</span>
          <span>{comment.trim().length}/1000</span>
        </div>
      </div>

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="rounded-xl border border-destructive/25 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={submitting}>
          {submitting ? (
            <Loader2 aria-hidden="true" className="size-4 animate-spin" />
          ) : (
            <Star aria-hidden="true" className="size-4" />
          )}
          {submitting ? "Saving…" : submitLabel}
        </Button>
        {onCancel ? (
          <Button type="button" variant="outline" disabled={submitting} onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
      </div>
    </form>
  );
}
