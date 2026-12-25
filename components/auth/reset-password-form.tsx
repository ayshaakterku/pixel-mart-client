"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, CheckCircle2, KeyRound, Link2, Loader2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

const resetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .regex(/[A-Z]/, "Include at least one uppercase letter")
      .regex(/[a-z]/, "Include at least one lowercase letter"),
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;

function InvalidLink({ reason }: { reason?: string | null }) {
  return (
    <div className="space-y-5">
      <div
        role="alert"
        className="rounded-2xl border border-destructive/25 bg-destructive/8 p-5"
      >
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-destructive/12 text-destructive">
            <Link2 className="size-5" aria-hidden="true" />
          </span>
          <div className="space-y-1.5">
            <h2 className="font-display text-lg font-semibold">This link can&apos;t be used</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {reason ??
                "Your password reset link is invalid, has already been used, or has expired. Reset links stay valid for 60 minutes."}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        <Button asChild size="lg" className="w-full">
          <Link href="/forgot-password">
            <KeyRound className="size-4" aria-hidden="true" />
            Request a new reset link
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg" className="w-full">
          <Link href="/login">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to sign in
          </Link>
        </Button>
      </div>
    </div>
  );
}

export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const linkError = searchParams.get("error");
  const [formError, setFormError] = useState<string | null>(null);
  const [linkInvalid, setLinkInvalid] = useState(false);
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  if (done) {
    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-moss/25 bg-moss/8 p-5">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-moss/15 text-moss">
              <CheckCircle2 className="size-5" aria-hidden="true" />
            </span>
            <div className="space-y-1.5">
              <h2 className="font-display text-lg font-semibold">Password updated</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Your password has been changed and any other active sessions were signed out. Sign
                in with your new password to continue.
              </p>
            </div>
          </div>
        </div>

        <Button asChild size="lg" className="w-full">
          <Link href="/login">
            <KeyRound className="size-4" aria-hidden="true" />
            Sign in with your new password
          </Link>
        </Button>
      </div>
    );
  }

  if (!token || linkError || linkInvalid) {
    return <InvalidLink />;
  }

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const { error } = await authClient.resetPassword({
      newPassword: values.newPassword,
      token,
    });

    if (error) {
      if (error.status === 400) {
        setLinkInvalid(true);
        toast.error("This reset link is invalid or has expired.");
        return;
      }
      const message =
        error.status === 429
          ? "Too many attempts. Please wait a moment and try again."
          : "We couldn't update your password right now. Please try again in a moment.";
      setFormError(message);
      toast.error(message);
      return;
    }

    setDone(true);
    toast.success("Password updated. You can now sign in.");
  });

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
          <Label htmlFor="reset-password">New password</Label>
          <Input
            id="reset-password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 6 characters"
            aria-invalid={errors.newPassword ? "true" : undefined}
            aria-describedby={
              errors.newPassword ? "reset-password-error" : "reset-password-hint"
            }
            {...register("newPassword")}
          />
          {errors.newPassword ? (
            <p id="reset-password-error" className="text-xs text-destructive">
              {errors.newPassword.message}
            </p>
          ) : (
            <p id="reset-password-hint" className="text-xs text-muted-foreground">
              Use at least 6 characters with one uppercase and one lowercase letter.
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reset-confirm-password">Confirm new password</Label>
          <Input
            id="reset-confirm-password"
            type="password"
            autoComplete="new-password"
            placeholder="Repeat your new password"
            aria-invalid={errors.confirmPassword ? "true" : undefined}
            aria-describedby={
              errors.confirmPassword ? "reset-confirm-password-error" : undefined
            }
            {...register("confirmPassword")}
          />
          {errors.confirmPassword ? (
            <p id="reset-confirm-password-error" className="text-xs text-destructive">
              {errors.confirmPassword.message}
            </p>
          ) : null}
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
          {isSubmitting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <KeyRound className="size-4" aria-hidden="true" />
          )}
          {isSubmitting ? "Updating password..." : "Update password"}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Link expired?{" "}
        <Link
          href="/forgot-password"
          className="font-medium text-brand underline-offset-4 hover:underline"
        >
          Request a new one
        </Link>
      </p>
    </div>
  );
}
