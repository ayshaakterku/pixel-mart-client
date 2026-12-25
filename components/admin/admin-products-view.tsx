"use client";

import {
  Archive,
  ArchiveRestore,
  Check,
  Eye,
  Package,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { EmptyState } from "@/components/dashboard/empty-state";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { PaginationBar } from "@/components/dashboard/pagination-bar";
import { ProductDetailsDialog } from "@/components/dashboard/product-details-dialog";
import { ReasonDialog } from "@/components/dashboard/reason-dialog";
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
  type AdminProduct,
  type ProductStatus,
} from "@/lib/catalog";
import {
  approveAdminProduct,
  archiveAdminProduct,
  deleteAdminProduct,
  getAdminProducts,
  rejectAdminProduct,
  restoreAdminProduct,
} from "@/lib/catalog-api";
import type { PaginationMeta } from "@/lib/types";

type StatusFilter = ProductStatus | "all";

const statusTabs: { value: StatusFilter; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "archived", label: "Archived" },
  { value: "all", label: "All" },
];

const PAGE_LIMIT = 8;

export function AdminProductsView() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("pending");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [result, setResult] = useState<{
    key: string;
    items: AdminProduct[];
    meta: PaginationMeta;
  } | null>(null);
  const [errorState, setErrorState] = useState<{ key: string; message: string } | null>(
    null,
  );

  const [detailsProduct, setDetailsProduct] = useState<AdminProduct | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<AdminProduct | null>(null);
  const [confirm, setConfirm] = useState<{
    type: "archive" | "restore" | "delete";
    product: AdminProduct;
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

    getAdminProducts({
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
          message: getApiErrorMessage(error, "Could not load products."),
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

  function refreshAfterChange(leavesCurrentFilter: boolean) {
    if (leavesCurrentFilter && items.length === 1 && page > 1) {
      setPage(page - 1);
    } else {
      setReloadKey((value) => value + 1);
    }
  }

  function handleStatusChange(value: string) {
    setStatusFilter(value as StatusFilter);
    setPage(1);
  }

  function resetFilters() {
    setStatusFilter("pending");
    setSearchInput("");
    setDebouncedSearch("");
    setPage(1);
  }

  async function handleApprove(product: AdminProduct) {
    setBusyId(product.id);
    try {
      await approveAdminProduct(product.id);
      toast.success(`"${product.name}" approved and published`);
      refreshAfterChange(
        statusFilter === "pending" || statusFilter === "rejected",
      );
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not approve this product."));
    } finally {
      setBusyId(null);
    }
  }

  async function handleReject(reason: string): Promise<boolean> {
    if (!rejectTarget) return false;
    setBusyId(rejectTarget.id);
    try {
      await rejectAdminProduct(rejectTarget.id, reason);
      toast.success(`"${rejectTarget.name}" rejected`);
      if (detailsProduct?.id === rejectTarget.id) setDetailsProduct(null);
      refreshAfterChange(
        statusFilter === "pending" || statusFilter === "approved",
      );
      return true;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not reject this product."));
      return false;
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmAction() {
    if (!confirm) return;
    const { type, product } = confirm;
    try {
      if (type === "archive") {
        await archiveAdminProduct(product.id);
        toast.success(`"${product.name}" archived`);
      } else if (type === "restore") {
        await restoreAdminProduct(product.id);
        toast.success(`"${product.name}" unarchived`);
      } else {
        await deleteAdminProduct(product.id);
        toast.success(`"${product.name}" deleted`);
      }
      setConfirm(null);
      if (detailsProduct?.id === product.id) setDetailsProduct(null);
      refreshAfterChange(statusFilter !== "all");
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          type === "archive"
            ? "Could not archive this product."
            : type === "restore"
              ? "Could not unarchive this product."
              : "Could not delete this product.",
        ),
      );
    }
  }

  const searching = debouncedSearch !== "";

  let emptyTitle = "No products found";
  let emptyDescription = "Products submitted by sellers will appear here for moderation.";
  if (searching) {
    emptyTitle = "No products match your search";
    emptyDescription =
      "Search matches product names and seller names or emails. Try a different term or clear the search.";
  } else if (statusFilter === "pending") {
    emptyTitle = "Nothing waiting for review";
    emptyDescription =
      "New product submissions and resubmitted edits appear here. The review queue is clear.";
  } else if (statusFilter === "approved") {
    emptyTitle = "No approved products yet";
    emptyDescription = "Approve a pending product to publish it on the storefront.";
  } else if (statusFilter === "rejected") {
    emptyTitle = "No rejected products";
    emptyDescription =
      "Products you reject with feedback will be listed here until a seller resubmits them.";
  } else if (statusFilter === "archived") {
    emptyTitle = "No archived products";
    emptyDescription = "Archived products are hidden from the storefront and listed here.";
  }

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Admin"
        title="Products"
        description="Moderate every listing on PixelMart. Pending products and resubmitted edits wait here; rejecting requires a clear reason the seller can act on."
      />

      <div className="surface-card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border p-4 xl:flex-row xl:items-center xl:justify-between">
          <Tabs value={statusFilter} onValueChange={handleStatusChange}>
            <TabsList className="w-full justify-start overflow-x-auto sm:w-fit">
              {statusTabs.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value} className="px-3">
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <div className="relative w-full xl:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search product or seller…"
              aria-label="Search products"
              className="pl-9"
            />
          </div>
        </div>

        {isError ? (
          <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <p className="text-sm text-destructive">{errorState?.message}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setErrorState(null);
                setReloadKey((value) => value + 1);
              }}
            >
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
                <Skeleton className="h-11 w-16 shrink-0 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-3 w-1/4" />
                </div>
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={Package}
            title={emptyTitle}
            description={emptyDescription}
            action={
              searching || statusFilter !== "pending" ? (
                <Button variant="outline" onClick={resetFilters}>
                  {searching ? "Clear search" : "View pending queue"}
                </Button>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table className="min-w-[1060px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Seller</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Sales</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Updated</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((product) => {
                    const rowBusy = busyId === product.id;
                    return (
                      <TableRow key={product.id}>
                        <TableCell className="max-w-[240px]">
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
                                {product.tags.length > 0
                                  ? ` · ${product.tags.slice(0, 2).join(", ")}`
                                  : ""}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="max-w-[180px]">
                          <p className="truncate text-sm font-medium">
                            {product.seller?.name ?? "Unknown seller"}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {product.seller?.email ?? "—"}
                          </p>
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
                        <TableCell className="max-w-[200px]">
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
                          <div className="flex items-center justify-end gap-0.5">
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`View ${product.name}`}
                              title="View details"
                              onClick={() => setDetailsProduct(product)}
                            >
                              <Eye className="size-4" />
                            </Button>
                            {product.status === "pending" ||
                            product.status === "rejected" ? (
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                className="text-moss hover:bg-moss/10 hover:text-moss"
                                disabled={rowBusy}
                                aria-label={`Approve ${product.name}`}
                                title="Approve and publish"
                                onClick={() => void handleApprove(product)}
                              >
                                <Check className="size-4" />
                              </Button>
                            ) : null}
                            {product.status !== "archived" ? (
                              <>
                                <Button
                                  variant="ghost"
                                  size="icon-sm"
                                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                  disabled={rowBusy}
                                  aria-label={`Reject ${product.name}`}
                                  title="Reject with reason"
                                  onClick={() => setRejectTarget(product)}
                                >
                                  <X className="size-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon-sm"
                                  disabled={rowBusy}
                                  aria-label={`Archive ${product.name}`}
                                  title="Archive product"
                                  onClick={() =>
                                    setConfirm({ type: "archive", product })
                                  }
                                >
                                  <Archive className="size-4" />
                                </Button>
                              </>
                            ) : (
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                disabled={rowBusy}
                                aria-label={`Unarchive ${product.name}`}
                                title="Unarchive product"
                                onClick={() =>
                                  setConfirm({ type: "restore", product })
                                }
                              >
                                <ArchiveRestore className="size-4" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                              disabled={rowBusy}
                              aria-label={`Delete ${product.name}`}
                              title="Delete permanently"
                              onClick={() => setConfirm({ type: "delete", product })}
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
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
        showSeller
      />

      <ReasonDialog
        open={rejectTarget !== null}
        onOpenChange={(open) => {
          if (!open) setRejectTarget(null);
        }}
        title="Reject this product?"
        description={
          rejectTarget
            ? `Tell the seller what to fix in "${rejectTarget.name}". The product is hidden immediately and the seller sees this reason in My Products before resubmitting.`
            : ""
        }
        label="Moderation reason"
        placeholder="For example: Preview images are low resolution and the description does not explain what files are included."
        confirmLabel="Reject product"
        onSubmit={handleReject}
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
              <span className="font-medium text-foreground">{confirm.product.name}</span> by{" "}
              {confirm.product.seller?.name ?? "this seller"} will be hidden from the
              storefront and paused from review, rejection and editing until it is unarchived.
            </>
          ) : confirm?.type === "restore" ? (
            <>
              <span className="font-medium text-foreground">{confirm.product.name}</span> by{" "}
              {confirm.product.seller?.name ?? "this seller"} will return to the status it
              had before archiving. If it was approved, it will be visible on the storefront again.
            </>
          ) : (
            <>
              <span className="font-medium text-foreground">{confirm?.product.name}</span> and its
              private product file will be permanently removed for every user. This cannot be
              undone.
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
