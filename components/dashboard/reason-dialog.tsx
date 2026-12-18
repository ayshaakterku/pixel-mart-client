"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type ReasonDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  label: string;
  placeholder: string;
  confirmLabel?: string;
  minLength?: number;
  maxLength?: number;
  /** Return true to close the dialog after a successful submit. */
  onSubmit: (reason: string) => Promise<boolean>;
};

/**
 * Dialog that collects a required free-text reason (used for rejecting seller
 * applications and products). Validates length before calling `onSubmit`.
 */
export function ReasonDialog({
  open,
  onOpenChange,
  title,
  description,
  label,
  placeholder,
  confirmLabel = "Submit",
  minLength = 5,
  maxLength = 500,
  onSubmit,
}: ReasonDialogProps) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function handleOpenChange(next: boolean) {
    if (busy) return;
    if (!next) {
      setReason("");
      setError(null);
    }
    onOpenChange(next);
  }

  async function handleConfirm() {
    const trimmed = reason.trim();
    if (trimmed.length < minLength) {
      setError(`Please write at least ${minLength} characters.`);
      return;
    }
    if (trimmed.length > maxLength) {
      setError(`Please keep the reason under ${maxLength} characters.`);
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const shouldClose = await onSubmit(trimmed);
      if (shouldClose) {
        setReason("");
        setError(null);
        onOpenChange(false);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-semibold tracking-tight">
            {title}
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
            {description}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="reason-dialog-input">{label}</Label>
            <span className="text-xs text-muted-foreground">
              {reason.trim().length}/{maxLength}
            </span>
          </div>
          <Textarea
            id="reason-dialog-input"
            rows={4}
            value={reason}
            placeholder={placeholder}
            disabled={busy}
            aria-invalid={error ? "true" : undefined}
            onChange={(event) => {
              setReason(event.target.value);
              if (error) setError(null);
            }}
          />
          {error ? (
            <p role="alert" className="text-xs font-medium text-destructive">
              {error}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              This message is shown to the {label.toLowerCase().includes("moderation") ? "seller" : "applicant"} so they know what to fix.
            </p>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => handleOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={busy}
            onClick={() => void handleConfirm()}
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : null}
            {busy ? "Submitting…" : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
