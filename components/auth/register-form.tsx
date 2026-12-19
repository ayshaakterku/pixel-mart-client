"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  Check,
  Loader2,
  ShieldCheck,
  ShoppingBag,
  Store,
  Upload,
  UserPlus,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { clearTokenCache, getMyProfile } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { loginHref, safeNextPath } from "@/lib/auth-utils";
import { roleDashboardPath } from "@/lib/site";
import { uploadImageFile } from "@/lib/uploads";
import { cn } from "@/lib/utils";

type RegisterIntent = "buyer" | "seller";

const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(60, "Name must be at most 60 characters"),
    email: z.email("Enter a valid email address"),
    image: z
      .string()
      .trim()
      .refine(
        (value) => value === "" || /^https?:\/\/\S+$/i.test(value),
        "Enter a valid image URL (http or https)",
      ),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .regex(/[A-Z]/, "Include at least one uppercase letter")
      .regex(/[a-z]/, "Include at least one lowercase letter"),
    confirmPassword: z.string().min(1, "Confirm your password"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

type RegisterValues = z.infer<typeof registerSchema>;

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.09 3.56-5.17 3.56-8.86Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.29v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.29 14.29A7.2 7.2 0 0 1 4.91 12c0-.79.14-1.57.38-2.29V6.62H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l4-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.6 4.58 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l4 3.09C6.23 6.87 8.88 4.76 12 4.76Z"
      />
    </svg>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNextPath(searchParams.get("next"));
  const [intent, setIntent] = useState<RegisterIntent>(() =>
    searchParams.get("intent") === "seller" ? "seller" : "buyer",
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sellerApplyPath = "/become-seller#apply";

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", image: "", password: "", confirmPassword: "" },
  });

  const imageUrl = useWatch({ control, name: "image" }) ?? "";
  const nameValue = useWatch({ control, name: "name" }) ?? "";
  const showPreview = /^https?:\/\/\S+$/i.test(imageUrl.trim());

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const { error } = await authClient.signUp.email({
      name: values.name.trim(),
      email: values.email.trim(),
      password: values.password,
      image: values.image.trim() || undefined,
    });

    if (error) {
      const message =
        error.status === 422 || error.status === 400
          ? (error.message ?? "Please check your details and try again.")
          : error.status === 409
            ? "An account with this email already exists. Try logging in instead."
            : error.status === 429
              ? "Too many attempts. Please wait a moment and try again."
              : (error.message ?? "Could not create your account. Please try again.");
      setFormError(message);
      toast.error(message);
      return;
    }

    clearTokenCache();
    toast.success(
      intent === "seller"
        ? "Account created — next, submit your seller application."
        : "Account created — welcome to PixelMart!",
    );

    try {
      const profile = await getMyProfile();
      router.replace(
        intent === "seller"
          ? sellerApplyPath
          : (next ?? roleDashboardPath[profile.role]),
      );
    } catch {
      router.replace(intent === "seller" ? sellerApplyPath : (next ?? "/dashboard"));
    }
    router.refresh();
  });

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const url = await uploadImageFile(file);
      setValue("image", url, { shouldValidate: true, shouldDirty: true });
      toast.success("Photo uploaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed. Paste a direct URL instead.");
    } finally {
      setUploading(false);
    }
  }

  async function handleGoogle() {
    setFormError(null);
    setGoogleLoading(true);
    const origin = window.location.origin;
    const callbackPath =
      intent === "seller" ? "/become-seller" : (next ?? "/dashboard");
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: `${origin}${callbackPath}`,
      errorCallbackURL: `${origin}/register`,
    });
    if (error) {
      setGoogleLoading(false);
      const message = error.message ?? "Google sign-up is unavailable right now.";
      setFormError(message);
      toast.error(message);
    }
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
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-foreground">
            How do you want to use PixelMart?
          </legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {(
              [
                {
                  value: "buyer",
                  title: "Buyer",
                  description: "Shop, download and review products",
                  icon: ShoppingBag,
                },
                {
                  value: "seller",
                  title: "Seller",
                  description: "Open a storefront and sell your work",
                  icon: Store,
                },
              ] as const
            ).map((option) => {
              const Icon = option.icon;
              const selected = intent === option.value;
              return (
                <label
                  key={option.value}
                  className={cn(
                    "relative flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition-colors focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-card",
                    selected
                      ? "border-brand bg-brand/6 shadow-paper"
                      : "border-border bg-card hover:border-brand/35",
                  )}
                >
                  <input
                    type="radio"
                    name="register-intent"
                    value={option.value}
                    checked={selected}
                    onChange={() => setIntent(option.value)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-xl transition-colors",
                      selected ? "bg-brand text-primary-foreground" : "bg-muted text-muted-foreground",
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-foreground">{option.title}</span>
                      {selected ? (
                        <Check aria-hidden="true" className="size-4 shrink-0 text-brand" />
                      ) : null}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                      {option.description}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {intent === "seller"
              ? "Seller access is granted after an admin approves your store application. Your new account starts as a buyer until then."
              : "Buyer accounts can purchase, download, review and save products to a wishlist."}
          </p>
        </fieldset>

        {intent === "seller" ? (
          <div
            role="note"
            className="flex items-start gap-3 rounded-xl border border-brand/20 bg-brand/5 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground"
          >
            <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand" />
            <p>
              For account security, every new registration is created as a buyer. After you
              create your account, we&apos;ll take you straight to the{" "}
              <span className="font-medium text-foreground">Become a Seller</span> application.
              Once an admin approves it, your role changes to Seller and the seller dashboard
              unlocks.
            </p>
          </div>
        ) : null}

        <div className="space-y-1.5">
          <Label htmlFor="register-name">Full name</Label>
          <Input
            id="register-name"
            autoComplete="name"
            placeholder="Ayesha Rahman"
            aria-invalid={errors.name ? "true" : undefined}
            aria-describedby={errors.name ? "register-name-error" : undefined}
            {...register("name")}
          />
          {errors.name ? (
            <p id="register-name-error" className="text-xs text-destructive">
              {errors.name.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="register-email">Email</Label>
          <Input
            id="register-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={errors.email ? "true" : undefined}
            aria-describedby={errors.email ? "register-email-error" : undefined}
            {...register("email")}
          />
          {errors.email ? (
            <p id="register-email-error" className="text-xs text-destructive">
              {errors.email.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="register-image">Profile photo (optional)</Label>
          <div className="flex items-start gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-muted">
              {showPreview ? (
                <Image
                  src={imageUrl.trim()}
                  alt="Profile photo preview"
                  width={44}
                  height={44}
                  unoptimized
                  className="size-11 object-cover"
                />
              ) : (
                <span className="font-display text-lg font-semibold text-muted-foreground">
                  {(nameValue.trim()[0] ?? "P").toUpperCase()}
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <Input
                id="register-image"
                type="url"
                placeholder="https://… or upload below"
                aria-invalid={errors.image ? "true" : undefined}
                aria-describedby={errors.image ? "register-image-error" : undefined}
                {...register("image")}
              />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={(event) => void handleFileChange(event)}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
              >
                {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
                {uploading ? "Uploading…" : "Upload photo"}
              </Button>
            </div>
          </div>
          {errors.image ? (
            <p id="register-image-error" className="text-xs text-destructive">
              {errors.image.message}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Paste a direct image link or upload a PNG, JPEG, WebP or GIF up to 3.5 MB.
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="register-password">Password</Label>
            <Input
              id="register-password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 6 characters"
              aria-invalid={errors.password ? "true" : undefined}
              aria-describedby={errors.password ? "register-password-error" : "register-password-hint"}
              {...register("password")}
            />
            {errors.password ? (
              <p id="register-password-error" className="text-xs text-destructive">
                {errors.password.message}
              </p>
            ) : (
              <p id="register-password-hint" className="text-xs text-muted-foreground">
                6+ characters with upper and lowercase letters.
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="register-confirm">Confirm password</Label>
            <Input
              id="register-confirm"
              type="password"
              autoComplete="new-password"
              placeholder="Repeat your password"
              aria-invalid={errors.confirmPassword ? "true" : undefined}
              aria-describedby={errors.confirmPassword ? "register-confirm-error" : undefined}
              {...register("confirmPassword")}
            />
            {errors.confirmPassword ? (
              <p id="register-confirm-error" className="text-xs text-destructive">
                {errors.confirmPassword.message}
              </p>
            ) : null}
          </div>
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={isSubmitting || uploading}>
          {isSubmitting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <UserPlus className="size-4" />
          )}
          {isSubmitting
            ? "Creating your account…"
            : intent === "seller"
              ? "Create account & apply to sell"
              : "Create buyer account"}
        </Button>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {intent === "seller"
            ? "You'll choose store details on the next step. Only approved applications unlock seller features and publishing."
            : "New accounts start as buyers. You can apply to become a seller from your dashboard at any time."}
        </p>
      </form>

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or sign up with
        <span className="h-px flex-1 bg-border" />
      </div>

      <Button
        type="button"
        variant="outline"
        size="lg"
        className="w-full"
        disabled={googleLoading || isSubmitting}
        onClick={() => void handleGoogle()}
      >
        {googleLoading ? <Loader2 className="size-4 animate-spin" /> : <GoogleIcon />}
        {googleLoading ? "Redirecting to Google…" : "Continue with Google"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={loginHref(next)}
          className="font-medium text-brand underline-offset-4 hover:underline"
        >
          Login
        </Link>
      </p>
    </div>
  );
}
