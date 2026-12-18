"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  FolderTree,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { EmptyState } from "@/components/dashboard/empty-state";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getApiErrorMessage } from "@/lib/api";
import { formatDate, type Category } from "@/lib/catalog";
import {
  createCategory,
  deleteCategory,
  getAdminCategories,
  updateCategory,
} from "@/lib/catalog-api";

const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name must be at least 2 characters")
    .max(50, "Category name must be at most 50 characters"),
  slug: z
    .string()
    .trim()
    .max(60, "Slug must be at most 60 characters")
    .refine(
      (value) =>
        value === "" || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value),
      "Use lowercase letters, numbers and single hyphens (for example ui-kits)",
    )
    .refine(
      (value) => value === "" || value.length >= 2,
      "Slug must be at least 2 characters",
    ),
  isActive: z.boolean(),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

function CategoryFormDialog({
  category,
  onOpenChange,
  onSaved,
}: {
  category: Category | null;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}) {
  const isEdit = category !== null;
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name ?? "",
      slug: category?.slug ?? "",
      isActive: category?.isActive ?? true,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const slug = values.slug.trim();
    try {
      if (category) {
        const updated = await updateCategory(category.id, {
          name: values.name,
          isActive: values.isActive,
          ...(slug ? { slug } : {}),
        });
        toast.success(`Category "${updated.name}" updated`);
      } else {
        const created = await createCategory({
          name: values.name,
          isActive: values.isActive,
          ...(slug ? { slug } : {}),
        });
        toast.success(`Category "${created.name}" created`);
      }
      onSaved();
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        isEdit ? "Could not update the category." : "Could not create the category.",
      );
      setFormError(message);
      toast.error(message);
    }
  });

  return (
    <Dialog
      open
      onOpenChange={(next) => {
        if (!isSubmitting) onOpenChange(next);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-semibold tracking-tight">
            {isEdit ? `Edit ${category.name}` : "New category"}
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
            {isEdit
              ? "Update the display name, URL slug or visibility. Inactive categories stay on existing products but cannot be chosen for new ones."
              : "Active categories are available to sellers when they add or edit a product."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} noValidate className="space-y-4">
          {formError ? (
            <div
              role="alert"
              className="rounded-xl border border-destructive/25 bg-destructive/8 px-3.5 py-2.5 text-sm text-destructive"
            >
              {formError}
            </div>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="category-name">Category name</Label>
            <Input
              id="category-name"
              placeholder="UI Kits"
              aria-invalid={errors.name ? "true" : undefined}
              {...register("name")}
            />
            {errors.name ? (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="category-slug">Slug</Label>
            <Input
              id="category-slug"
              placeholder="ui-kits"
              aria-invalid={errors.slug ? "true" : undefined}
              {...register("slug")}
            />
            {errors.slug ? (
              <p className="text-xs text-destructive">{errors.slug.message}</p>
            ) : (
              <p className="text-xs text-muted-foreground">
                {isEdit
                  ? "Used in storefront filter URLs. Clear it to keep the current slug."
                  : "Optional. Leave blank to generate it from the name."}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-muted/35 px-3.5 py-3">
            <div>
              <Label htmlFor="category-active">Active</Label>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Sellers can only pick active categories.
              </p>
            </div>
            <Controller
              control={control}
              name="isActive"
              render={({ field }) => (
                <Switch
                  id="category-active"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  disabled={isSubmitting}
                />
              )}
            />
          </div>

          <DialogFooter className="gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
              {isSubmitting
                ? "Saving…"
                : isEdit
                  ? "Save changes"
                  : "Create category"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AdminCategoriesView() {
  const [result, setResult] = useState<{ key: string; items: Category[] } | null>(
    null,
  );
  const [errorState, setErrorState] = useState<{ key: string; message: string } | null>(
    null,
  );
  const [reloadKey, setReloadKey] = useState(0);
  const [dialogState, setDialogState] = useState<
    { mode: "create" } | { mode: "edit"; category: Category } | null
  >(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  const queryKey = String(reloadKey);

  useEffect(() => {
    let cancelled = false;
    const key = String(reloadKey);

    getAdminCategories()
      .then((items) => {
        if (cancelled) return;
        setResult({ key, items });
        setErrorState(null);
      })
      .catch((error) => {
        if (cancelled) return;
        setErrorState({
          key,
          message: getApiErrorMessage(error, "Could not load categories."),
        });
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const isCurrent = result?.key === queryKey;
  const isError = errorState?.key === queryKey;
  const loading = !isCurrent && !isError;
  const items = isCurrent && result ? result.items : [];
  const activeCount = items.filter((item) => item.isActive).length;

  function reload() {
    setErrorState(null);
    setReloadKey((value) => value + 1);
  }

  async function handleToggle(category: Category) {
    setTogglingId(category.id);
    try {
      const updated = await updateCategory(category.id, {
        isActive: !category.isActive,
      });
      toast.success(
        `"${updated.name}" ${updated.isActive ? "activated" : "deactivated"}`,
      );
      setResult((previous) => {
        if (!previous || previous.key !== queryKey) return previous;
        return {
          ...previous,
          items: previous.items.map((item) =>
            item.id === updated.id ? updated : item,
          ),
        };
      });
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not update the category."));
    } finally {
      setTogglingId(null);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await deleteCategory(deleteTarget.id);
      toast.success(`Category "${deleteTarget.name}" deleted`);
      setDeleteTarget(null);
      if (dialogState?.mode === "edit" && dialogState.category.id === deleteTarget.id) {
        setDialogState(null);
      }
      reload();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not delete the category."));
    }
  }

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Admin"
        title="Categories"
        description="Organise the marketplace catalogue. Deactivating a category hides it from seller forms and storefront filters without touching existing products."
        actions={
          <Button onClick={() => setDialogState({ mode: "create" })}>
            <Plus className="size-4" />
            Add category
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total categories", value: loading ? null : items.length },
          { label: "Active", value: loading ? null : activeCount },
          { label: "Inactive", value: loading ? null : items.length - activeCount },
        ].map((stat) => (
          <div key={stat.label} className="surface-card p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {stat.label}
            </p>
            {stat.value === null ? (
              <Skeleton className="mt-2 h-8 w-16" />
            ) : (
              <p className="mt-1 font-display text-3xl font-semibold tracking-tight">
                {stat.value}
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="surface-card overflow-hidden">
        {isError ? (
          <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <p className="text-sm text-destructive">{errorState?.message}</p>
            <Button variant="outline" size="sm" onClick={reload}>
              <RefreshCw className="size-3.5" />
              Try again
            </Button>
          </div>
        ) : loading ? (
          <div className="space-y-3 p-4">
            {[0, 1, 2, 3].map((row) => (
              <div
                key={row}
                className="flex items-center gap-4 rounded-xl border border-border p-3"
              >
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-28" />
                </div>
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={FolderTree}
            title="No categories yet"
            description="Create categories such as Website Templates, UI Kits or Illustrations so sellers can classify their products and buyers can filter the storefront."
            action={
              <Button onClick={() => setDialogState({ mode: "create" })}>
                <Plus className="size-4" />
                Add category
              </Button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <Table className="min-w-[720px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <span className="flex size-8 items-center justify-center rounded-lg bg-brand/10 text-brand">
                          <FolderTree className="size-4" />
                        </span>
                        <span className="font-medium">{category.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <code className="rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
                        {category.slug}
                      </code>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <Switch
                          checked={category.isActive}
                          disabled={togglingId === category.id}
                          aria-label={`${category.isActive ? "Deactivate" : "Activate"} ${category.name}`}
                          onCheckedChange={() => void handleToggle(category)}
                        />
                        <Badge variant={category.isActive ? "success" : "secondary"}>
                          {category.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {formatDate(category.createdAt)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Edit ${category.name}`}
                          title="Edit category"
                          onClick={() =>
                            setDialogState({ mode: "edit", category })
                          }
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          aria-label={`Delete ${category.name}`}
                          title="Delete category"
                          onClick={() => setDeleteTarget(category)}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {dialogState ? (
        <CategoryFormDialog
          key={dialogState.mode === "edit" ? dialogState.category.id : "new"}
          category={dialogState.mode === "edit" ? dialogState.category : null}
          onOpenChange={(open) => {
            if (!open) setDialogState(null);
          }}
          onSaved={() => {
            setDialogState(null);
            reload();
          }}
        />
      ) : null}

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete this category?"
        description={
          deleteTarget ? (
            <>
              <span className="font-medium text-foreground">{deleteTarget.name}</span> will be
              removed permanently. Categories that are still used by any product cannot be
              deleted — deactivate them instead.
            </>
          ) : null
        }
        confirmLabel="Delete category"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  );
}
