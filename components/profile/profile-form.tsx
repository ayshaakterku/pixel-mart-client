"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save, ShieldCheck, Upload } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
import { roleLabels } from "@/lib/site";
import type { PublicUser } from "@/lib/types";
import { uploadImageFile } from "@/lib/uploads";

const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(60, "Name must be at most 60 characters"),
  image: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || /^https?:\/\/\S+$/i.test(value),
      "Enter a valid image URL (http or https)",
    ),
  phone: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || /^[+0-9()\-.\s]{6,30}$/.test(value),
      "Enter a valid phone number",
    ),
  bio: z.string().trim().max(500, "Bio must be at most 500 characters"),
});

type ProfileValues = z.infer<typeof profileSchema>;

function valuesFromUser(user: PublicUser): ProfileValues {
  return {
    name: user.name,
    image: user.image ?? "",
    phone: user.phone ?? "",
    bio: user.bio ?? "",
  };
}

export function ProfileForm() {
  const { user, setUser } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: user ? valuesFromUser(user) : { name: "", image: "", phone: "", bio: "" },
  });

  const userId = user?.id;
  useEffect(() => {
    if (user) reset(valuesFromUser(user));
    // Only re-sync when the signed-in account changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, reset]);

  const imageUrl = useWatch({ control, name: "image" }) ?? "";
  const nameValue = useWatch({ control, name: "name" }) ?? "";
  const bioLength = (useWatch({ control, name: "bio" }) ?? "").length;

  if (!user) return null;

  const showPreview = /^https?:\/\/\S+$/i.test(imageUrl.trim());

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const response = await apiFetch<{ user: PublicUser }>("/api/users/me", {
        method: "PATCH",
        body: values,
      });
      setUser(response.data.user);
      reset(valuesFromUser(response.data.user));
      toast.success("Profile updated");
    } catch (error) {
      const message = getApiErrorMessage(error, "Could not update your profile. Please try again.");
      setFormError(message);
      toast.error(message);
    }
  });

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const url = await uploadImageFile(file);
      setValue("image", url, { shouldValidate: true, shouldDirty: true });
      toast.success("Photo uploaded — save to apply the change");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Upload failed. Paste a direct URL instead.",
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <form onSubmit={onSubmit} className="surface-card space-y-5 p-6" noValidate>
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight">Your details</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Update how you appear on PixelMart. Your email, role and account status are managed
            by the platform.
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

        <div className="space-y-1.5">
          <Label htmlFor="profile-name">Full name</Label>
          <Input
            id="profile-name"
            autoComplete="name"
            aria-invalid={errors.name ? "true" : undefined}
            {...register("name")}
          />
          {errors.name ? <p className="text-xs text-destructive">{errors.name.message}</p> : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="profile-image">Profile photo</Label>
          <div className="flex items-start gap-3">
            <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-muted">
              {showPreview ? (
                <Image
                  src={imageUrl.trim()}
                  alt="Profile photo preview"
                  width={56}
                  height={56}
                  unoptimized
                  className="size-14 object-cover"
                />
              ) : (
                <span className="font-display text-xl font-semibold text-muted-foreground">
                  {(nameValue.trim()[0] ?? user.name[0] ?? "P").toUpperCase()}
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <Input
                id="profile-image"
                type="url"
                placeholder="https://example.com/photo.jpg"
                aria-invalid={errors.image ? "true" : undefined}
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
                {uploading ? "Uploading…" : "Upload new photo"}
              </Button>
            </div>
          </div>
          {errors.image ? <p className="text-xs text-destructive">{errors.image.message}</p> : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="profile-phone">Phone</Label>
          <Input
            id="profile-phone"
            type="tel"
            autoComplete="tel"
            placeholder="+880 1700 000000"
            aria-invalid={errors.phone ? "true" : undefined}
            {...register("phone")}
          />
          {errors.phone ? <p className="text-xs text-destructive">{errors.phone.message}</p> : null}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="profile-bio">Bio</Label>
            <span className="text-xs text-muted-foreground">{bioLength}/500</span>
          </div>
          <Textarea
            id="profile-bio"
            rows={4}
            placeholder="A short introduction — what you build, what you love."
            aria-invalid={errors.bio ? "true" : undefined}
            {...register("bio")}
          />
          {errors.bio ? <p className="text-xs text-destructive">{errors.bio.message}</p> : null}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-border pt-5">
          <Button
            type="button"
            variant="ghost"
            disabled={!isDirty || isSubmitting}
            onClick={() => reset(valuesFromUser(user))}
          >
            Discard changes
          </Button>
          <Button type="submit" disabled={isSubmitting || uploading || !isDirty}>
            {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            {isSubmitting ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </form>

      <aside className="space-y-4">
        <div className="surface-card space-y-4 p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Account
          </h2>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Email</dt>
              <dd className="mt-0.5 break-all font-medium">{user.email}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Role</dt>
              <dd className="mt-1">
                <Badge variant="brand">{roleLabels[user.role]}</Badge>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Account status</dt>
              <dd className="mt-1">
                <Badge variant={user.status === "active" ? "success" : "destructive"}>
                  {user.status === "active" ? "Active" : "Blocked"}
                </Badge>
              </dd>
            </div>
          </dl>
          <p className="flex items-start gap-2 rounded-xl bg-muted/70 p-3 text-xs leading-relaxed text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-moss" />
            Role and status can only be changed by an administrator and cannot be edited here.
          </p>
        </div>
      </aside>
    </div>
  );
}
