"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ImageUploadInput } from "@/components/seller/image-upload-input";
import { ProductFileField } from "@/components/seller/product-file-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TagInput } from "@/components/ui/tag-input";
import { Textarea } from "@/components/ui/textarea";
import { getApiErrorMessage } from "@/lib/api";
import {
  MAX_PRODUCT_PRICE_CENTS,
  MIN_PRODUCT_PRICE_CENTS,
  centsToDollarInput,
  formatMoney,
  isProductFileType,
  isValidHttpUrl,
  parseDollarsToCents,
  type Category,
  type ProductCorePayload,
  type SellerProduct,
  type UpdateProductPayload,
} from "@/lib/catalog";
import {
  createProduct as createSellerProduct,
  getCategories,
  updateProduct as updateSellerProduct,
} from "@/lib/catalog-api";
import type { UploadedProductFile } from "@/lib/uploads";

const priceField = z
  .string()
  .trim()
  .min(1, "Enter a regular price")
  .refine(
    (value) => parseDollarsToCents(value) !== null,
    "Enter a valid price with up to 2 decimals (for example 49.00)",
  )
  .refine((value) => {
    const cents = parseDollarsToCents(value);
    return cents === null || cents >= MIN_PRODUCT_PRICE_CENTS;
  }, "Price must be at least $0.50")
  .refine((value) => {
    const cents = parseDollarsToCents(value);
    return cents === null || cents <= MAX_PRODUCT_PRICE_CENTS;
  }, "Price must be at most $10,000.00");

const discountField = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || parseDollarsToCents(value) !== null,
    "Enter a valid discount price with up to 2 decimals (for example 39.00)",
  )
  .refine((value) => {
    if (value === "") return true;
    const cents = parseDollarsToCents(value);
    return cents === null || cents >= MIN_PRODUCT_PRICE_CENTS;
  }, "Discount price must be at least $0.50")
  .refine((value) => {
    if (value === "") return true;
    const cents = parseDollarsToCents(value);
    return cents === null || cents <= MAX_PRODUCT_PRICE_CENTS;
  }, "Discount price must be at most $10,000.00");

const productFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Product name must be at least 3 characters")
      .max(120, "Product name must be at most 120 characters"),
    categoryId: z.string().min(1, "Choose a category"),
    shortDescription: z
      .string()
      .trim()
      .min(10, "Short description must be at least 10 characters")
      .max(200, "Short description must be at most 200 characters"),
    description: z
      .string()
      .trim()
      .min(30, "Full description must be at least 30 characters")
      .max(5000, "Full description must be at most 5000 characters"),
    thumbnail: z
      .string()
      .trim()
      .min(1, "Add a thumbnail image")
      .refine(isValidHttpUrl, "Enter a valid thumbnail image URL (http or https)"),
    previews: z
      .array(
        z.object({
          url: z
            .string()
            .trim()
            .min(1, "Add an image URL or remove this row")
            .refine(isValidHttpUrl, "Enter a valid preview image URL (http or https)"),
        }),
      )
      .min(1, "Add at least one preview image")
      .max(6, "Add at most 6 preview images"),
    price: priceField,
    discountPrice: discountField,
    tags: z.array(z.string()).min(1, "Add at least one tag").max(10, "Use at most 10 tags"),
  })
  .superRefine((data, ctx) => {
    if (data.discountPrice === "") return;
    const price = parseDollarsToCents(data.price);
    const discount = parseDollarsToCents(data.discountPrice);
    if (price !== null && discount !== null && discount >= price) {
      ctx.addIssue({
        code: "custom",
        path: ["discountPrice"],
        message: "Discount price must be lower than the regular price",
      });
    }
  });

type ProductFormValues = z.infer<typeof productFormSchema>;

function valuesFromProduct(product?: SellerProduct): ProductFormValues {
  return {
    name: product?.name ?? "",
    categoryId: product?.category?.id ?? "",
    shortDescription: product?.shortDescription ?? "",
    description: product?.description ?? "",
    thumbnail: product?.thumbnail ?? "",
    previews:
      product && product.previews.length > 0
        ? product.previews.map((url) => ({ url }))
        : [{ url: "" }],
    price: product ? centsToDollarInput(product.price) : "",
    discountPrice: product ? centsToDollarInput(product.discountPrice) : "",
    tags: product?.tags ?? [],
  };
}

type ProductFormProps = {
  mode: "create" | "edit";
  product?: SellerProduct;
};

export function ProductForm({ mode, product }: ProductFormProps) {
  const router = useRouter();
  const isEdit = mode === "edit" && Boolean(product);

  const [categories, setCategories] = useState<Category[] | null>(null);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<UploadedProductFile | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const list = await getCategories();
        if (cancelled) return;
        setCategories(list);
        setCategoriesError(null);
      } catch (error) {
        if (cancelled) return;
        setCategories([]);
        setCategoriesError(getApiErrorMessage(error, "Could not load categories."));
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const retryCategories = async () => {
    setCategories(null);
    setCategoriesError(null);
    try {
      const list = await getCategories();
      setCategories(list);
    } catch (error) {
      setCategories([]);
      setCategoriesError(getApiErrorMessage(error, "Could not load categories."));
    }
  };

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: valuesFromProduct(product),
  });

  const { fields: previewFields, append: appendPreview, remove: removePreview } =
    useFieldArray({ control, name: "previews" });

  const watchedPrice = useWatch({ control, name: "price" });
  const watchedDiscount = useWatch({ control, name: "discountPrice" });
  const shortDescriptionLength = (useWatch({ control, name: "shortDescription" }) ?? "").length;
  const descriptionLength = (useWatch({ control, name: "description" }) ?? "").length;

  const livePriceCents = parseDollarsToCents(watchedPrice ?? "");
  const liveDiscountCents = parseDollarsToCents(watchedDiscount ?? "");
  const buyerPaysCents = liveDiscountCents ?? livePriceCents;

  const categoryOptions = useMemo(() => {
    const list = categories ?? [];
    if (isEdit && product?.category && !list.some((item) => item.id === product.category?.id)) {
      return [
        ...list,
        {
          id: product.category.id,
          name: `${product.category.name} (inactive — choose another)`,
          slug: product.category.slug,
          isActive: false,
          createdAt: "",
          updatedAt: "",
        },
      ];
    }
    return list;
  }, [categories, isEdit, product]);

  if (isEdit && product?.status === "archived") {
    return (
      <div className="surface-card space-y-3 p-6">
        <h2 className="font-display text-xl font-semibold">This product is archived</h2>
        <p className="text-sm text-muted-foreground">
          Archived products cannot be edited or resubmitted. Unarchive it from My Products first if
          you want to make changes.
        </p>
        <Button variant="outline" asChild>
          <Link href="/dashboard/seller/products">Back to My Products</Link>
        </Button>
      </div>
    );
  }

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    setFileError(null);

    if (!isEdit && !uploadedFile) {
      setFileError("Upload the private product file before submitting.");
      toast.error("Upload the private product file before submitting.");
      return;
    }

    const price = parseDollarsToCents(values.price);
    if (price === null) {
      setFormError("Enter a valid regular price.");
      return;
    }
    const discountPrice =
      values.discountPrice === "" ? null : parseDollarsToCents(values.discountPrice);

    const core: ProductCorePayload = {
      name: values.name,
      categoryId: values.categoryId,
      shortDescription: values.shortDescription,
      description: values.description,
      thumbnail: values.thumbnail,
      previews: values.previews.map((item) => item.url),
      price,
      discountPrice,
      tags: values.tags,
    };

    try {
      if (isEdit && product) {
        const payload: UpdateProductPayload = { ...core };
        if (uploadedFile) {
          payload.fileKey = uploadedFile.fileKey;
          payload.fileType = uploadedFile.fileType;
          payload.fileSize = uploadedFile.fileSize;
        }
        const result = await updateSellerProduct(product.id, payload);
        toast.success(
          result.resubmitted
            ? "Changes saved — product resubmitted for admin review"
            : "Product updated",
        );
      } else {
        if (!uploadedFile) return;
        await createSellerProduct({
          ...core,
          fileKey: uploadedFile.fileKey,
          fileType: uploadedFile.fileType,
          fileSize: uploadedFile.fileSize,
        });
        toast.success("Product submitted for admin review");
      }
      router.push("/dashboard/seller/products");
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        isEdit
          ? "Could not update the product. Please try again."
          : "Could not submit the product. Please try again.",
      );
      setFormError(message);
      toast.error(message);
    }
  });

  const submitLabel = isEdit ? "Save changes" : "Submit for review";

  return (
    <div className="space-y-5">
      {isEdit && product ? (
        <ProductStatusNotice product={product} />
      ) : (
        <div className="flex items-start gap-3 rounded-2xl border border-border bg-muted/40 px-4 py-3 text-sm leading-relaxed text-muted-foreground">
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-brand" />
          <p>
            New products are saved as <span className="font-medium text-foreground">pending</span>{" "}
            and stay hidden from the storefront until an administrator approves them.
          </p>
        </div>
      )}

      <form onSubmit={onSubmit} noValidate className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          {formError ? (
            <div
              role="alert"
              className="rounded-xl border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm text-destructive"
            >
              {formError}
            </div>
          ) : null}

          <section className="surface-card space-y-5 p-6">
            <div>
              <h2 className="font-display text-xl font-semibold tracking-tight">Product details</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Name your product clearly and explain what buyers receive.
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="product-name">Product name</Label>
              <Input
                id="product-name"
                placeholder="Editorial Portfolio Template"
                aria-invalid={errors.name ? "true" : undefined}
                {...register("name")}
              />
              {errors.name ? <p className="text-xs text-destructive">{errors.name.message}</p> : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="product-category">Category</Label>
              {categories === null ? (
                <div className="h-9 w-full animate-pulse rounded-lg bg-muted" aria-hidden="true" />
              ) : categoriesError ? (
                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-destructive/25 bg-destructive/8 px-3.5 py-2.5 text-sm text-destructive">
                  <span>{categoriesError}</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void retryCategories()}
                  >
                    Try again
                  </Button>
                </div>
              ) : categoryOptions.length === 0 ? (
                <p className="rounded-xl border border-border bg-muted/40 px-3.5 py-2.5 text-sm text-muted-foreground">
                  No active categories are available yet. Ask an administrator to add one before
                  publishing.
                </p>
              ) : (
                <Controller
                  control={control}
                  name="categoryId"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger
                        id="product-category"
                        className="h-9 w-full rounded-lg border-input bg-transparent"
                        aria-invalid={errors.categoryId ? "true" : undefined}
                      >
                        <SelectValue placeholder="Choose a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categoryOptions.map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              )}
              {errors.categoryId ? (
                <p className="text-xs text-destructive">{errors.categoryId.message}</p>
              ) : null}
              <p className="text-xs text-muted-foreground">
                Only active categories can be selected for new or edited products.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="product-short-description">Short description</Label>
                <span className="text-xs text-muted-foreground">{shortDescriptionLength}/200</span>
              </div>
              <Textarea
                id="product-short-description"
                rows={2}
                placeholder="One or two sentences that appear on product cards and search results."
                aria-invalid={errors.shortDescription ? "true" : undefined}
                {...register("shortDescription")}
              />
              {errors.shortDescription ? (
                <p className="text-xs text-destructive">{errors.shortDescription.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="product-description">Full description</Label>
                <span className="text-xs text-muted-foreground">{descriptionLength}/5000</span>
              </div>
              <Textarea
                id="product-description"
                rows={7}
                placeholder="Describe what is included, who it is for, technical requirements and how buyers should use the files."
                aria-invalid={errors.description ? "true" : undefined}
                {...register("description")}
              />
              {errors.description ? (
                <p className="text-xs text-destructive">{errors.description.message}</p>
              ) : null}
            </div>
          </section>

          <section className="surface-card space-y-5 p-6">
            <div>
              <h2 className="font-display text-xl font-semibold tracking-tight">Images</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Use a 16:10 thumbnail for product cards and up to six preview images for the
                details page. Paste a direct URL or upload a file.
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="product-thumbnail">Thumbnail</Label>
              <Controller
                control={control}
                name="thumbnail"
                render={({ field, fieldState }) => (
                  <ImageUploadInput
                    id="product-thumbnail"
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="https://example.com/thumbnail.jpg"
                    invalid={Boolean(fieldState.error)}
                    previewAlt="Thumbnail preview"
                  />
                )}
              />
              {errors.thumbnail ? (
                <p className="text-xs text-destructive">{errors.thumbnail.message}</p>
              ) : null}
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Preview images</Label>
                <Badge variant="secondary">{previewFields.length}/6</Badge>
              </div>
              <div className="space-y-3">
                {previewFields.map((item, index) => (
                  <div key={item.id} className="rounded-2xl border border-border bg-muted/25 p-3.5">
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Preview {index + 1}
                      </p>
                      {previewFields.length > 1 ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Remove preview ${index + 1}`}
                          onClick={() => removePreview(index)}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      ) : null}
                    </div>
                    <Controller
                      control={control}
                      name={`previews.${index}.url`}
                      render={({ field, fieldState }) => (
                        <ImageUploadInput
                          id={`product-preview-${index}`}
                          value={field.value}
                          onChange={field.onChange}
                          placeholder="https://example.com/preview-1.jpg"
                          invalid={Boolean(fieldState.error)}
                          previewAlt={`Preview ${index + 1} preview`}
                        />
                      )}
                    />
                    {errors.previews?.[index]?.url ? (
                      <p className="mt-2 text-xs text-destructive">
                        {errors.previews[index]?.url?.message}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={previewFields.length >= 6}
                onClick={() => appendPreview({ url: "" })}
              >
                <Plus className="size-4" />
                Add preview image
              </Button>
            </div>
          </section>

          <section className="surface-card space-y-5 p-6">
            <div>
              <h2 className="font-display text-xl font-semibold tracking-tight">Pricing</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Prices are charged in USD. Discounts are optional and must be lower than the
                regular price.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="product-price">Regular price (USD)</Label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                    $
                  </span>
                  <Input
                    id="product-price"
                    inputMode="decimal"
                    placeholder="49.00"
                    className="pl-7"
                    aria-invalid={errors.price ? "true" : undefined}
                    {...register("price")}
                  />
                </div>
                {errors.price ? (
                  <p className="text-xs text-destructive">{errors.price.message}</p>
                ) : (
                  <p className="text-xs text-muted-foreground">Minimum $0.50, maximum $10,000.00.</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="product-discount">Discount price (USD, optional)</Label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                    $
                  </span>
                  <Input
                    id="product-discount"
                    inputMode="decimal"
                    placeholder="39.00"
                    className="pl-7"
                    aria-invalid={errors.discountPrice ? "true" : undefined}
                    {...register("discountPrice")}
                  />
                </div>
                {errors.discountPrice ? (
                  <p className="text-xs text-destructive">{errors.discountPrice.message}</p>
                ) : (
                  <p className="text-xs text-muted-foreground">Leave blank when not discounted.</p>
                )}
              </div>
            </div>

            {buyerPaysCents !== null ? (
              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-muted/35 px-4 py-3 text-sm">
                <span className="text-muted-foreground">Storefront price</span>
                <span className="font-display text-xl font-semibold tracking-tight">
                  {formatMoney(buyerPaysCents)}
                </span>
                {liveDiscountCents !== null &&
                livePriceCents !== null &&
                liveDiscountCents < livePriceCents ? (
                  <span className="text-sm text-muted-foreground line-through">
                    {formatMoney(livePriceCents)}
                  </span>
                ) : null}
                <span className="ml-auto text-xs text-muted-foreground">
                  You receive 90% of each sale after the 10% platform commission.
                </span>
              </div>
            ) : null}
          </section>

          <section className="surface-card space-y-5 p-6">
            <div>
              <h2 className="font-display text-xl font-semibold tracking-tight">Tags</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Add up to 10 descriptive tags so buyers can find your product through search.
              </p>
            </div>
            <Controller
              control={control}
              name="tags"
              render={({ field, fieldState }) => (
                <TagInput
                  id="product-tags"
                  value={field.value}
                  onChange={field.onChange}
                  invalid={Boolean(fieldState.error)}
                />
              )}
            />
            {errors.tags ? (
              <p className="text-xs text-destructive">
                {errors.tags.message ?? errors.tags.root?.message}
              </p>
            ) : null}
          </section>

          <section className="surface-card space-y-5 p-6">
            <div>
              <h2 className="font-display text-xl font-semibold tracking-tight">Private file</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {isEdit
                  ? "Your current file stays attached unless you upload a replacement."
                  : "Upload the file buyers will download after purchase. It is stored privately and never exposed publicly."}
              </p>
            </div>
            <ProductFileField
              uploaded={uploadedFile}
              onUploadedChange={(file) => {
                setUploadedFile(file);
                if (file) setFileError(null);
              }}
              existingFile={
                product
                  ? {
                      fileType: isProductFileType(product.fileType) ? product.fileType : "zip",
                      fileSize: product.fileSize,
                    }
                  : null
              }
              error={fileError}
              disabled={isSubmitting}
            />
          </section>
        </div>

        <aside className="space-y-4">
          <div className="surface-card space-y-4 p-5 lg:sticky lg:top-24">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Before you submit
            </h2>
            <ul className="space-y-2.5 text-sm">
              {[
                "Product name, category and descriptions are complete",
                "Thumbnail and at least one preview image are set",
                "Pricing is in USD with any discount below the regular price",
                isEdit ? "Current file is attached or a replacement is uploaded" : "Private product file is uploaded",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-muted-foreground">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-moss" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Button
              type="submit"
              className="w-full"
              disabled={isSubmitting || categories === null}
            >
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Send className="size-4" />
              )}
              {isSubmitting ? "Saving…" : submitLabel}
            </Button>
            <Button type="button" variant="outline" className="w-full" asChild>
              <Link href="/dashboard/seller/products">Cancel</Link>
            </Button>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Products are reviewed by an administrator. Editing an approved or rejected product
              sends it back to pending until it is approved again.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}

function ProductStatusNotice({ product }: { product: SellerProduct }) {
  if (product.status === "rejected") {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-destructive/25 bg-destructive/8 px-4 py-3.5 text-sm text-destructive"
      >
        <p className="font-semibold">This product was rejected</p>
        <p className="mt-1 leading-relaxed">
          {product.rejectionReason ?? "No reason was provided."}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-destructive/80">
          Fix the issues above and save. Your changes will be resubmitted for admin review.
        </p>
      </div>
    );
  }

  if (product.status === "approved") {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-gold/40 bg-gold/15 px-4 py-3.5 text-sm text-gold-foreground">
        <AlertCircle className="mt-0.5 size-4 shrink-0" />
        <p className="leading-relaxed">
          This product is <span className="font-semibold">live on the storefront</span>. Saving
          changes moves it back to pending review until an administrator approves it again.
        </p>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 rounded-2xl border border-border bg-muted/40 px-4 py-3.5 text-sm text-muted-foreground">
      <AlertCircle className="mt-0.5 size-4 shrink-0 text-brand" />
      <p className="leading-relaxed">
        This product is <span className="font-medium text-foreground">waiting for admin review</span>
        . Saving changes updates the pending submission.
      </p>
    </div>
  );
}
