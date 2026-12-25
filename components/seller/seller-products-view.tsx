"use client";

import {
  Archive,
  ArchiveRestore,
  Eye,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { EmptyState } from "@/components/dashboard/empty-state";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { PaginationBar } from "@/components/dashboard/pagination-bar";
import { ProductDetailsDialog } from "@/components/dashboard/product-details-dialog";
import { ProductStatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getApiErrorMessage } from "@/lib/api";
import {
  formatDate,
  formatMoney,
  type ProductStatus,
  type SellerProduct,
} from "@/lib/catalog";
import {
  archiveMyProduct,
  deleteMyProduct,
  getMyProducts,
  restoreMyProduct,
} from "@/lib/catalog-api";
import type { PaginationMeta } from "@/lib/types";

type StatusFilter = ProductStatus | "all";

const statusTabs: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending" },
  { value: "rejected", label: "Rejected" },
  { value: "archived", label: "Archived" },
];

const PAGE_LIMIT = 8;

export function SellerProductsView() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [result, setResult] = useState<{
    key: string;
    items: SellerProduct[];
    meta: PaginationMeta;
  } | null>(null);
  const [errorState, setErrorState] = useState<{ key: string; message: string } | null>(
    null,
  );

  const [detailsProduct, setDetailsProduct] = useState<SellerProduct | null>(null);
  const [confirm, setConfirm] = useState<{
    type: "archive" | "restore" | "delete";
    product: SellerProduct;
  } | null>(null);

  const queryKey = `${statusFilter}|${debouncedSearch}|${page}|${reloadKey}`;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    const key = `${statusFilter}|${debouncedSearch}|${page}|${reloadKey}`;

    getMyProducts({
      status: statusFilter,
      q: debouncedSearch || undefined,
      page,
      limit: PAGE_LIMIT,
    })
      .then((response) => {
        if (cancelled) return;
        setResult({ key, items: response.items, meta: response.meta });
        setErrorState(null);
      })
      .catch((error) => {
        if (cancelled) return;
        setErrorState({
          key,
          message: getApiErrorMessage(error, "Could not load your products."),
        });
      });

    return () => {
      cancelled = true;
    };
  }, [statusFilter, debouncedSearch, page, reloadKey]);

  const isCurrent = result?.key === queryKey;
  const isError = errorState?.key === queryKey;
  const loading = !isCurrent && !isError;
  const items = isCurrent && result ? result.items : [];
  const meta = isCurrent && result ? result.meta : null;

  const hasFilters = statusFilter !== "all" || debouncedSearch !== "";

  function handleStatusChange(value: string) {
    setStatusFilter(value as StatusFilter);
    setPage(1);
  }

  function clearFilters() {
    setStatusFilter("all");
    setSearchInput("");
    setDebouncedSearch("");
    setPage(1);
  }

  function retry() {
    setErrorState(null);
    setReloadKey((value) => value + 1);
  }

  async function handleConfirmAction() {
    if (!confirm) return;
    const { type, product } = confirm;
    try {
      if (type === "archive") {
        await archiveMyProduct(product.id);
        toast.success("Product archived");
      } else if (type === "restore") {
        await restoreMyProduct(product.id);
        toast.success("Product unarchived");
      } else {
        await deleteMyProduct(product.id);
        toast.success("Product deleted");
      }
      setConfirm(null);
      if (detailsProduct?.id === product.id) setDetailsProduct(null);
      const leavesCurrentFilter =
        type === "delete" ||
        (type === "archive" && statusFilter !== "all" && statusFilter !== "archived") ||
        (type === "restore" && statusFilter === "archived");
      if (leavesCurrentFilter && items.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        setReloadKey((value) => value + 1);
      }
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          type === "archive"
            ? "Could not archive the product."
            : type === "restore"
              ? "Could not unarchive the product."
              : "Could not delete the product.",
        ),
      );
    }
  }

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Seller"
        title="My products"
        description="Track every listing through review. Approved products appear on the storefront; edits to live or rejected products return to pending until an admin reviews them again."
        actions={
          <Button asChild>
            <Link href="/dashboard/seller/products/add">
              <Plus className="size-4" />
              Add product
            </Link>
          </Button>
        }
      />

      <div className="surface-card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center lg:justify-between">
          <Tabs value={statusFilter} onValueChange={handleStatusChange}>
            <TabsList className="w-full justify-start overflow-x-auto sm:w-fit">
              {statusTabs.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value} className="px-3">
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <div className="relative w-full lg:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search products…"
              aria-label="Search my products"
              className="pl-9"
            />
          </div>
        </div>

        {isError ? (
          <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <p className="text-sm text-destructive">{errorState?.message}</p>
            <Button variant="outline" size="sm" onClick={retry}>
              <RefreshCw className="size-3.5" />
              Try again
            </Button>
          </div>
        ) : loading ? (
          <div className="space-y-3 p-4">
            {[0, 1, 2, 3].map((row) => (
              <div key={row} className="flex items-center gap-4 rounded-xl border border-border p-3">
                <Skeleton className="h-11 w-16 shrink-0 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          hasFilters ? (
            <EmptyState
              icon={Search}
              title="No products match your filters"
              description="Try a different status or search term, or clear the filters to see all of your products."
              action={
                <Button variant="outline" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={Package}
              title="No products yet"
              description="Add your first digital product with a private file, preview images and pricing. It will be submitted for admin review right away."
              action={
                <Button asChild>
                  <Link href="/dashboard/seller/products/add">
                    <Plus className="size-4" />
                    Add product
                  </Link>
                </Button>
              }
            />
          )
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table className="min-w-[860px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Sales</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Updated</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="max-w-[260px]">
                        <div className="flex items-center gap-3">
                          <div className="relative h-11 w-16 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                            {product.thumbnail ? (
                              <Image
                                src={product.thumbnail}
                                alt={product.name}
                                fill
                                unoptimized
                                sizes="64px"
                                className="object-cover"
                              />
                            ) : null}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium">{product.name}</p>
                            <p className="truncate text-xs text-muted-foreground">
                              {product.fileType.toUpperCase()}
                              {product.tags.length > 0 ? ` · ${product.tags.slice(0, 2).join(", ")}` : ""}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {product.category?.name ?? "—"}
                      </TableCell>
                      <TableCell>
                        <div className="space-y-0.5">
                          <p className="font-medium">
                            {formatMoney(product.discountPrice ?? product.price)}
                          </p>
                          {product.discountPrice !== null ? (
                            <p className="text-xs text-muted-foreground line-through">
                              {formatMoney(product.price)}
                            </p>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell>{product.totalSales}</TableCell>
                      <TableCell>
                        {product.ratingCount > 0 ? (
                          <span className="inline-flex items-center gap-1 text-sm">
                            <Star className="size-3.5 fill-current text-gold" />
                            {product.ratingAvg.toFixed(1)}
                            <span className="text-xs text-muted-foreground">
                              ({product.ratingCount})
                            </span>
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="max-w-[220px]">
                        <ProductStatusBadge status={product.status} />
                        {product.status === "rejected" && product.rejectionReason ? (
                          <p className="mt-1 line-clamp-2 text-xs leading-snug text-destructive">
                            {product.rejectionReason}
                          </p>
                        ) : null}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">
                        {formatDate(product.updatedAt)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`View ${product.name}`}
                            title="View details"
                            onClick={() => setDetailsProduct(product)}
                          >
                            <Eye className="size-4" />
                          </Button>
                          {product.status !== "archived" ? (
                            <>
                              <Button variant="ghost" size="icon-sm" asChild>
                                <Link
                                  href={`/dashboard/seller/products/${product.id}/edit`}
                                  aria-label={`Edit ${product.name}`}
                                  title="Edit product"
                                >
                                  <Pencil className="size-4" />
                                </Link>
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label={`Archive ${product.name}`}
                                title="Archive product"
                                onClick={() => setConfirm({ type: "archive", product })}
                              >
                                <Archive className="size-4" />
                              </Button>
                            </>
                          ) : (
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Unarchive ${product.name}`}
                              title="Unarchive product"
                              onClick={() => setConfirm({ type: "restore", product })}
                            >
                              <ArchiveRestore className="size-4" />
                            </Button>
                          )}
                          {product.totalSales === 0 ? (
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                              aria-label={`Delete ${product.name}`}
                              title="Delete product"
                              onClick={() => setConfirm({ type: "delete", product })}
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          ) : (
                            <span title="Products with sales can only be archived">
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                disabled
                                aria-label={`${product.name} has sales and can only be archived`}
                              >
                                <Trash2 className="size-4" />
                              </Button>
                            </span>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {meta ? (
              <PaginationBar meta={meta} onPageChange={setPage} disabled={loading} />
            ) : null}
          </>
        )}
      </div>

      <ProductDetailsDialog
        open={detailsProduct !== null}
        onOpenChange={(open) => {
          if (!open) setDetailsProduct(null);
        }}
        product={detailsProduct}
      />

      <ConfirmDialog
        open={confirm !== null}
        onOpenChange={(open) => {
          if (!open) setConfirm(null);
        }}
        title={
          confirm?.type === "archive"
            ? "Archive this product?"
            : confirm?.type === "restore"
              ? "Unarchive this product?"
              : "Delete this product?"
        }
        description={
          confirm?.type === "archive" ? (
            <>
              <span className="font-medium text-foreground">{confirm.product.name}</span> will be
              hidden from the storefront and can no longer be edited. You can view and unarchive
              it under the Archived tab.
            </>
          ) : confirm?.type === "restore" ? (
            <>
              <span className="font-medium text-foreground">{confirm.product.name}</span> will
              return to the status it had before archiving. If it was approved, it will be visible
              on the storefront again.
            </>
          ) : (
            <>
              <span className="font-medium text-foreground">{confirm?.product.name}</span> and its
              private file will be permanently removed. This cannot be undone.
            </>
          )
        }
        confirmLabel={
          confirm?.type === "archive"
            ? "Archive product"
            : confirm?.type === "restore"
              ? "Unarchive product"
              : "Delete product"
        }
        variant={confirm?.type === "delete" ? "destructive" : "default"}
        onConfirm={handleConfirmAction}
      />
    </div>
  );
}
