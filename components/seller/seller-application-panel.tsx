"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  Clock3,
  ExternalLink,
  Loader2,
  RefreshCw,
  Send,
  ShieldAlert,
  Store,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { SellerApplicationStatusBadge } from "@/components/dashboard/status-badge";
import { useAuth } from "@/components/providers/auth-provider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { getApiErrorMessage } from "@/lib/api";
import { getMySellerApplication, submitSellerApplication } from "@/lib/catalog-api";
import { formatDate, formatDateTime, type SellerApplication } from "@/lib/catalog";

const applicationSchema = z.object({
  storeName: z
    .string()
    .trim()
    .min(2, "Store name must be at least 2 characters")
    .max(80, "Store name must be at most 80 characters"),
  description: z
    .string()
    .trim()
    .min(20, "Describe your store in at least 20 characters")
    .max(1500, "Description must be at most 1500 characters"),
  phone: z
    .string()
    .trim()
    .max(30, "Phone number is too long")
    .regex(/^[+0-9()\-.\s]{6,30}$/, "Enter a valid phone number"),
  portfolioUrl: z
    .string()
    .trim()
    .max(500, "Portfolio URL must be at most 500 characters")
    .refine(
      (value) => value === "" || /^https?:\/\/\S+$/i.test(value),
      "Enter a valid URL starting with http:// or https://",
    ),
  experience: z.string().trim().max(1000, "Experience must be at most 1000 characters"),
});

type ApplicationValues = z.infer<typeof applicationSchema>;

function valuesFromApplication(
  application: SellerApplication | null,
): ApplicationValues {
  return {
    storeName: application?.storeName ?? "",
    description: application?.description ?? "",
    phone: application?.phone ?? "",
    portfolioUrl: application?.portfolioUrl ?? "",
    experience: application?.experience ?? "",
  };
}

function SellerApplicationForm({
  existing,
  onSubmitted,
}: {
  existing: SellerApplication | null;
  onSubmitted: (application: SellerApplication) => void;
}) {
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: valuesFromApplication(existing),
  });

  useEffect(() => {
    reset(valuesFromApplication(existing));
  }, [existing, reset]);

  const descriptionLength = (useWatch({ control, name: "description" }) ?? "").length;
  const experienceLength = (useWatch({ control, name: "experience" }) ?? "").length;

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const application = await submitSellerApplication({
        storeName: values.storeName,
        description: values.description,
        phone: values.phone,
        portfolioUrl: values.portfolioUrl || undefined,
        experience: values.experience || undefined,
      });
      toast.success("Seller application submitted for review");
      reset(valuesFromApplication(application));
      onSubmitted(application);
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        "Could not submit your application. Please try again.",
      );
      setFormError(message);
      toast.error(message);
    }
  });

  const isReapply = existing?.status === "rejected";

  return (
    <form onSubmit={onSubmit} className="surface-card space-y-5 p-6 md:p-8" noValidate>
      <div className="space-y-1">
        <h3 className="font-display text-2xl font-semibold tracking-tight">
          {isReapply ? "Update and re-apply" : "Tell us about your store"}
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {isReapply
            ? "Fix the points raised by the reviewer and submit your application again."
            : "An administrator reviews every application. Once approved, your account switches from buyer to seller and you can start publishing products."}
        </p>
      </div>

      {formError ? (
        <div
          role="alert"
          className="rounded-xl border border-destructive/25 bg-destructive/8 px-3.5 py-2.5 text-sm text-destructive"
        >
          {formError}
        </div>
      ) : null}

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="application-store-name">Store name</Label>
          <Input
            id="application-store-name"
            placeholder="Paper & Pixel Studio"
            autoComplete="organization"
            aria-invalid={errors.storeName ? "true" : undefined}
            {...register("storeName")}
          />
          {errors.storeName ? (
            <p className="text-xs text-destructive">{errors.storeName.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="application-phone">Contact phone</Label>
          <Input
            id="application-phone"
            type="tel"
            placeholder="+1 555 010 0123"
            autoComplete="tel"
            aria-invalid={errors.phone ? "true" : undefined}
            {...register("phone")}
          />
          {errors.phone ? (
            <p className="text-xs text-destructive">{errors.phone.message}</p>
          ) : null}
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="application-description">Store description</Label>
          <span className="text-xs text-muted-foreground">{descriptionLength}/1500</span>
        </div>
        <Textarea
          id="application-description"
          rows={5}
          placeholder="What do you make, who is it for, and what makes your digital products worth buying?"
          aria-invalid={errors.description ? "true" : undefined}
          {...register("description")}
        />
        {errors.description ? (
          <p className="text-xs text-destructive">{errors.description.message}</p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="application-portfolio">Portfolio or shop link (optional)</Label>
        <Input
          id="application-portfolio"
          type="url"
          placeholder="https://your-portfolio.com"
          aria-invalid={errors.portfolioUrl ? "true" : undefined}
          {...register("portfolioUrl")}
        />
        {errors.portfolioUrl ? (
          <p className="text-xs text-destructive">{errors.portfolioUrl.message}</p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="application-experience">Experience and product plans (optional)</Label>
          <span className="text-xs text-muted-foreground">{experienceLength}/1000</span>
        </div>
        <Textarea
          id="application-experience"
          rows={3}
          placeholder="Share your background and the kinds of products you plan to sell on PixelMart."
          aria-invalid={errors.experience ? "true" : undefined}
          {...register("experience")}
        />
        {errors.experience ? (
          <p className="text-xs text-destructive">{errors.experience.message}</p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
        <p className="text-xs leading-relaxed text-muted-foreground">
          By applying you agree to keep products original and accurately described. PixelMart
          charges a flat 10% commission on sales.
        </p>
        <Button type="submit" disabled={isSubmitting} className="shrink-0">
          {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
          {isSubmitting
            ? "Submitting…"
            : isReapply
              ? "Re-submit application"
              : "Submit application"}
        </Button>
      </div>
    </form>
  );
}

function ApplicationSummary({ application }: { application: SellerApplication }) {
  return (
    <dl className="grid gap-4 rounded-2xl border border-border bg-muted/40 p-4 text-sm sm:grid-cols-2">
      <div className="sm:col-span-2">
        <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Store name</dt>
        <dd className="mt-1 font-medium">{application.storeName}</dd>
      </div>
      <div className="sm:col-span-2">
        <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Description</dt>
        <dd className="mt-1 leading-relaxed text-muted-foreground">{application.description}</dd>
      </div>
      <div>
        <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Phone</dt>
        <dd className="mt-1">{application.phone}</dd>
      </div>
      <div>
        <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Portfolio</dt>
        <dd className="mt-1">
          {application.portfolioUrl ? (
            <a
              href={application.portfolioUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex max-w-full items-center gap-1 break-all text-brand hover:underline"
            >
              {application.portfolioUrl}
              <ExternalLink className="size-3.5 shrink-0" />
            </a>
          ) : (
            <span className="text-muted-foreground">Not provided</span>
          )}
        </dd>
      </div>
      <div>
        <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Submitted</dt>
        <dd className="mt-1">{formatDate(application.createdAt)}</dd>
      </div>
      <div>
        <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Last updated</dt>
        <dd className="mt-1">{formatDate(application.updatedAt)}</dd>
      </div>
      {application.reviewedAt ? (
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Reviewed</dt>
          <dd className="mt-1">{formatDateTime(application.reviewedAt)}</dd>
        </div>
      ) : null}
      {application.experience ? (
        <div className="sm:col-span-2">
          <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Experience and product plans
          </dt>
          <dd className="mt-1 leading-relaxed text-muted-foreground">{application.experience}</dd>
        </div>
      ) : null}
    </dl>
  );
}

export function SellerApplicationPanel() {
  const { user, isLoading, refreshProfile } = useAuth();
  const [applicationState, setApplicationState] = useState<{
    userId: string;
    application: SellerApplication | null;
  } | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const roleRefreshStarted = useRef(false);

  const userId = user?.id ?? null;
  const userRole = user?.role ?? null;
  const application =
    userId && applicationState?.userId === userId ? applicationState.application : null;

  useEffect(() => {
    if (!userId || userRole === "admin") return;
    const activeUserId = userId;
    let cancelled = false;

    async function load() {
      try {
        const latest = await getMySellerApplication();
        if (cancelled) return;
        setApplicationState({ userId: activeUserId, application: latest });
        setLoadError(null);
      } catch (error) {
        if (cancelled) return;
        setApplicationState({ userId: activeUserId, application: null });
        setLoadError(getApiErrorMessage(error, "Could not load your application status."));
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [userId, userRole]);

  const handleSubmitted = useCallback(
    (submitted: SellerApplication) => {
      if (userId) setApplicationState({ userId, application: submitted });
    },
    [userId],
  );

  const handleRetry = async () => {
    if (!userId) return;
    setRefreshing(true);
    try {
      const latest = await getMySellerApplication();
      setApplicationState({ userId, application: latest });
      setLoadError(null);
    } catch (error) {
      setLoadError(getApiErrorMessage(error, "Could not load your application status."));
    } finally {
      setRefreshing(false);
    }
  };

  // If an admin approved the application while the buyer is on this page,
  // refresh the live profile so the role switches to seller.
  const applicationStatus = application?.status ?? null;
  useEffect(() => {
    if (applicationStatus !== "approved" || userRole !== "buyer") {
      roleRefreshStarted.current = false;
      return;
    }
    if (roleRefreshStarted.current) return;
    roleRefreshStarted.current = true;
    refreshProfile().catch(() => {
      roleRefreshStarted.current = false;
    });
  }, [applicationStatus, userRole, refreshProfile]);

  const handleRefreshStatus = async () => {
    setRefreshing(true);
    try {
      if (userId) {
        const latest = await getMySellerApplication().catch(() => null);
        if (latest) {
          setApplicationState({ userId, application: latest });
          setLoadError(null);
        }
      }
      const refreshed = await refreshProfile().catch(() => null);
      if (refreshed && refreshed.role !== "buyer") {
        toast.success("Your seller application was approved. Welcome to your seller dashboard!");
      } else if (application?.status === "pending") {
        toast.message("Still pending", {
          description: "Your application is waiting for an admin review.",
        });
      }
    } finally {
      setRefreshing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="surface-card space-y-4 p-6 md:p-8">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-full max-w-lg" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="surface-card flex flex-col items-start gap-5 p-6 md:flex-row md:items-center md:justify-between md:p-8">
        <div className="space-y-2">
          <div className="flex size-11 items-center justify-center rounded-2xl bg-brand/12 text-brand">
            <Store className="size-5" />
          </div>
          <h2 className="font-display text-2xl font-semibold tracking-tight">
            Sign in to apply
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
            Seller applications are tied to your PixelMart account so you can track their status
            and keep your store details in one place. New accounts start as buyers and can apply
            straight away.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Button asChild>
            <Link href="/login?next=/become-seller">Login to apply</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/register?intent=seller&next=/become-seller">Create an account</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (user.role === "admin") {
    return (
      <div className="surface-card space-y-4 p-6 md:p-8">
        <div className="flex size-11 items-center justify-center rounded-2xl bg-brand/12 text-brand">
          <ShieldAlert className="size-5" />
        </div>
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          Admin accounts review seller applications
        </h2>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          You are signed in as an administrator, so you do not need a seller account. Review
          pending applications, approve or reject stores, and moderate products from the admin
          dashboard.
        </p>
        <Button asChild>
          <Link href="/dashboard/admin/sellers">Review seller applications</Link>
        </Button>
      </div>
    );
  }

  if (user.role === "seller") {
    return (
      <div className="surface-card space-y-5 p-6 md:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-2xl bg-moss/12 text-moss">
            <CheckCircle2 className="size-5" />
          </div>
          <SellerApplicationStatusBadge status="approved" />
        </div>
        <div className="space-y-2">
          <h2 className="font-display text-2xl font-semibold tracking-tight">
            Your seller account is active
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {application?.storeName ? (
              <>
                <span className="font-medium text-foreground">{application.storeName}</span> has
                been approved. You can publish products now — each new product is reviewed by an
                administrator before it appears on the storefront.
              </>
            ) : (
              "Your application was approved. You can publish products now — each new product is reviewed by an administrator before it appears on the storefront."
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link href="/dashboard/seller/products/add">Add your first product</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/dashboard/seller">Go to seller dashboard</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!applicationState || applicationState.userId !== user.id) {
    return (
      <div className="surface-card space-y-4 p-6 md:p-8">
        <Skeleton className="h-6 w-52" />
        <Skeleton className="h-4 w-full max-w-md" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (loadError && !application) {
    return (
      <Alert variant="destructive">
        <ShieldAlert />
        <AlertTitle>We couldn&apos;t load your application</AlertTitle>
        <AlertDescription className="flex flex-wrap items-center gap-3">
          <span>{loadError}</span>
          <Button
            variant="outline"
            size="sm"
            disabled={refreshing}
            onClick={() => void handleRetry()}
          >
            <RefreshCw className={refreshing ? "size-3.5 animate-spin" : "size-3.5"} />
            Try again
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (!application) {
    return <SellerApplicationForm existing={null} onSubmitted={handleSubmitted} />;
  }

  if (application.status === "pending") {
    return (
      <div className="surface-card space-y-5 p-6 md:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-2xl bg-gold/25 text-gold-foreground">
                <Clock3 className="size-5" />
              </div>
              <SellerApplicationStatusBadge status="pending" />
            </div>
            <h2 className="font-display text-2xl font-semibold tracking-tight">
              Your application is under review
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Thanks, {user.name}. An administrator will review your store details. You will be
              able to publish products as soon as the application is approved — while it is
              pending, seller tools stay locked.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={refreshing}
            onClick={() => void handleRefreshStatus()}
            className="shrink-0"
          >
            <RefreshCw className={refreshing ? "size-4 animate-spin" : "size-4"} />
            {refreshing ? "Checking…" : "Refresh status"}
          </Button>
        </div>
        <ApplicationSummary application={application} />
      </div>
    );
  }

  if (application.status === "approved") {
    return (
      <div className="surface-card space-y-5 p-6 md:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-2xl bg-moss/12 text-moss">
            <CheckCircle2 className="size-5" />
          </div>
          <SellerApplicationStatusBadge status="approved" />
        </div>
        <div className="space-y-2">
          <h2 className="font-display text-2xl font-semibold tracking-tight">
            Your application was approved
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Your account is being upgraded to a seller account. Refresh your profile to unlock the
            seller dashboard, or open it directly if the upgrade has already applied.
          </p>
        </div>
        <ApplicationSummary application={application} />
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link href="/dashboard/seller">Open seller dashboard</Link>
          </Button>
          <Button
            variant="outline"
            disabled={refreshing}
            onClick={() => void handleRefreshStatus()}
          >
            <RefreshCw className={refreshing ? "size-4 animate-spin" : "size-4"} />
            {refreshing ? "Refreshing…" : "Refresh my role"}
          </Button>
        </div>
      </div>
    );
  }

  // Rejected: show the reason and let the buyer re-apply with updated details.
  return (
    <div className="space-y-6">
      <div className="surface-card space-y-5 p-6 md:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <XCircle className="size-5" />
          </div>
          <SellerApplicationStatusBadge status="rejected" />
        </div>
        <div className="space-y-2">
          <h2 className="font-display text-2xl font-semibold tracking-tight">
            Your application needs changes
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            The reviewer asked for a few updates before your store can be approved. You can revise
            the details below and submit a new application.
          </p>
        </div>
        <div
          role="alert"
          className="rounded-xl border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm text-destructive"
        >
          <p className="font-medium">Reviewer feedback</p>
          <p className="mt-1 leading-relaxed">{application.rejectionReason ?? "No reason was recorded."}</p>
        </div>
        <ApplicationSummary application={application} />
      </div>
      <SellerApplicationForm existing={application} onSubmitted={handleSubmitted} />
    </div>
  );
}
