"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, CheckCircle2, Loader2, MailCheck, Send } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

const forgotPasswordSchema = z.object({
  email: z.email("Enter a valid email address"),
});

type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export function ForgotPasswordForm() {
  const [formError, setFormError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const email = values.email.trim();

    const { error } = await authClient.requestPasswordReset({
      email,
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      const message =
        error.status === 429
          ? "Too many reset requests. Please wait a few minutes and try again."
          : "We couldn't send the reset email right now. Please try again in a moment.";
      setFormError(message);
      toast.error(message);
      return;
    }

    setSentTo(email);
    toast.success("Check your inbox for the reset link.");
  });

  if (sentTo) {
    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-moss/25 bg-moss/8 p-5">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-moss/15 text-moss">
              <MailCheck className="size-5" aria-hidden="true" />
            </span>
            <div className="space-y-1.5">
              <h2 className="font-display text-lg font-semibold">Check your email</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                If an account exists for{" "}
                <span className="font-medium text-foreground">{sentTo}</span>, we sent a link to
                reset your password. The link expires in 60 minutes and can only be used once.
              </p>
            </div>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-muted-foreground">
          Can&apos;t find it? Check your spam or promotions folder. If nothing arrives, your email
          may not be registered or the mail service may be busy, so you can try again.
        </p>

        <div className="space-y-2.5">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full"
            onClick={() => {
              setSentTo(null);
              setFormError(null);
              reset({ email: "" });
            }}
          >
            <Send className="size-4" aria-hidden="true" />
            Use a different email
          </Button>
          <Button asChild size="lg" className="w-full">
            <Link href="/login">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to sign in
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {formError ? (
        <div
          role="alert"
          className="rounded-xl border border-destructive/25 bg-destructive/8 px-3.5 py-2.5 text-sm text-destructive"
        >
          {formError}
        </div>
      ) : null}

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="forgot-email">Email</Label>
          <Input
            id="forgot-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={errors.email ? "true" : undefined}
            aria-describedby={errors.email ? "forgot-email-error" : undefined}
            {...register("email")}
          />
          {errors.email ? (
            <p id="forgot-email-error" className="text-xs text-destructive">
              {errors.email.message}
            </p>
          ) : null}
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
          {isSubmitting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Send className="size-4" aria-hidden="true" />
          )}
          {isSubmitting ? "Sending link..." : "Send reset link"}
        </Button>
      </form>

      <div className="rounded-xl border border-border bg-muted/45 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
        <CheckCircle2 className="mr-1.5 inline size-3.5 text-moss" aria-hidden="true" />
        For your security we show the same confirmation whether or not an account matches the
        email.
      </div>

      <p className="text-center text-sm text-muted-foreground">
        Remembered your password?{" "}
        <Link
          href="/login"
          className="font-medium text-brand underline-offset-4 hover:underline"
        >
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
