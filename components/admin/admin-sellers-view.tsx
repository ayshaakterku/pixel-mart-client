"use client";

import {
  Check,
  ExternalLink,
  Eye,
  RefreshCw,
  Search,
  Store,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { EmptyState } from "@/components/dashboard/empty-state";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { PaginationBar } from "@/components/dashboard/pagination-bar";
import { ReasonDialog } from "@/components/dashboard/reason-dialog";
import { SellerApplicationStatusBadge } from "@/components/dashboard/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
  formatDateTime,
  type AdminSellerApplication,
  type SellerApplicationStatus,
} from "@/lib/catalog";
import {
  approveSellerApplication,
  getAdminSellerApplications,
  rejectSellerApplication,
} from "@/lib/catalog-api";
import type { PaginationMeta } from "@/lib/types";

type StatusFilter = SellerApplicationStatus | "all";

const statusTabs: { value: StatusFilter; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "all", label: "All" },
];

const PAGE_LIMIT = 8;

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function ApplicationDetailsDialog({
  application,
  onOpenChange,
}: {
  application: AdminSellerApplication | null;
  onOpenChange: (open: boolean) => void;
}) {
  if (!application) return null;
  const applicant = application.applicant;

  return (
    <Dialog open={application !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="pr-8 font-display text-xl font-semibold tracking-tight">
            {application.storeName}
          </DialogTitle>
          <DialogDescription className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <SellerApplicationStatusBadge status={application.status} />
            <span>Submitted {formatDate(application.createdAt)}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 text-sm">
          <div className="rounded-xl border border-border bg-muted/35 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Applicant
            </p>
            <div className="mt-2 flex items-center gap-3">
              <Avatar>
                {applicant?.image ? (
                  <AvatarImage src={applicant.image} alt={applicant.name} />
                ) : null}
                <AvatarFallback>{getInitials(applicant?.name ?? "?")}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate font-medium">{applicant?.name ?? "Unknown applicant"}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {applicant?.email ?? "Account unavailable"}
                </p>
              </div>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Store description
            </p>
            <p className="mt-1.5 whitespace-pre-line leading-relaxed">{application.description}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Phone
              </p>
              <p className="mt-1.5">{application.phone}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Portfolio
              </p>
              <p className="mt-1.5">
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
              </p>
            </div>
          </div>

          {application.experience ? (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Experience and product plans
              </p>
              <p className="mt-1.5 whitespace-pre-line leading-relaxed">
                {application.experience}
              </p>
            </div>
          ) : null}

          <dl className="grid gap-3 rounded-xl border border-border bg-muted/35 p-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Last updated
              </dt>
              <dd className="mt-1">{formatDateTime(application.updatedAt)}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Reviewed
              </dt>
              <dd className="mt-1">
                {application.reviewedAt ? formatDateTime(application.reviewedAt) : "Not reviewed"}
              </dd>
            </div>
          </dl>

          {application.status === "rejected" ? (
            <div
              role="alert"
              className="rounded-xl border border-destructive/25 bg-destructive/8 px-4 py-3 text-destructive"
            >
              <p className="font-semibold">Rejection reason</p>
              <p className="mt-1 leading-relaxed">
                {application.rejectionReason ?? "No reason recorded."}
              </p>
            </div>
          ) : null}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function AdminSellersView() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("pending");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [result, setResult] = useState<{
    key: string;
    items: AdminSellerApplication[];
    meta: PaginationMeta;
  } | null>(null);
  const [errorState, setErrorState] = useState<{ key: string; message: string } | null>(
    null,
  );

  const [detailsApplication, setDetailsApplication] =
    useState<AdminSellerApplication | null>(null);
  const [approveTarget, setApproveTarget] = useState<AdminSellerApplication | null>(null);
  const [rejectTarget, setRejectTarget] = useState<AdminSellerApplication | null>(null);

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

    getAdminSellerApplications({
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
          message: getApiErrorMessage(error, "Could not load seller applications."),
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

  function refreshAfterLeave(leavesCurrentFilter: boolean) {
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

  function clearFilters() {
    setStatusFilter("pending");
    setSearchInput("");
    setDebouncedSearch("");
    setPage(1);
  }

  async function handleApprove() {
    if (!approveTarget) return;
    try {
      await approveSellerApplication(approveTarget.id);
      toast.success(
        `${approveTarget.storeName} approved — the applicant is now a seller`,
      );
      setApproveTarget(null);
      if (detailsApplication?.id === approveTarget.id) setDetailsApplication(null);
      refreshAfterLeave(statusFilter === "pending");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not approve this application."));
    }
  }

  async function handleReject(reason: string): Promise<boolean> {
    if (!rejectTarget) return false;
    try {
      await rejectSellerApplication(rejectTarget.id, reason);
      toast.success(`Application for ${rejectTarget.storeName} rejected`);
      if (detailsApplication?.id === rejectTarget.id) setDetailsApplication(null);
      refreshAfterLeave(statusFilter === "pending");
      return true;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not reject this application."));
      return false;
    }
  }

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Admin"
        title="Seller applications"
        description="Review store applications. Approving an application promotes the applicant from buyer to seller immediately; rejecting it lets them revise and re-apply with your feedback."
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
              placeholder="Search store, applicant or email…"
              aria-label="Search seller applications"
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
                <Skeleton className="size-10 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          hasFilters ? (
            <EmptyState
              icon={Search}
              title="No applications match your filters"
              description="Try another status or search term. Clear the filters to see all pending applications."
              action={
                <Button variant="outline" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={Store}
              title="No seller applications yet"
              description="When buyers apply to open a storefront from the Become a Seller page, their applications appear here for review."
            />
          )
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table className="min-w-[940px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Applicant</TableHead>
                    <TableHead>Store</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((application) => {
                    const applicant = application.applicant;
                    return (
                      <TableRow key={application.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar>
                              {applicant?.image ? (
                                <AvatarImage src={applicant.image} alt={applicant.name} />
                              ) : null}
                              <AvatarFallback>
                                {getInitials(applicant?.name ?? "?")}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <p className="truncate font-medium">
                                {applicant?.name ?? "Unknown applicant"}
                              </p>
                              <p className="truncate text-xs text-muted-foreground">
                                {applicant?.email ?? "—"}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="max-w-[260px]">
                          <p className="font-medium">{application.storeName}</p>
                          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                            {application.description}
                          </p>
                        </TableCell>
                        <TableCell className="max-w-[180px]">
                          <p className="text-sm">{application.phone}</p>
                          {application.portfolioUrl ? (
                            <a
                              href={application.portfolioUrl}
                              target="_blank"
                              rel="noreferrer noopener"
                              className="mt-0.5 inline-flex max-w-full items-center gap-1 truncate text-xs text-brand hover:underline"
                            >
                              <span className="truncate">Portfolio</span>
                              <ExternalLink className="size-3 shrink-0" />
                            </a>
                          ) : null}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-muted-foreground">
                          {formatDate(application.createdAt)}
                        </TableCell>
                        <TableCell className="max-w-[220px]">
                          <SellerApplicationStatusBadge status={application.status} />
                          {application.status === "rejected" &&
                          application.rejectionReason ? (
                            <p className="mt-1 line-clamp-2 text-xs leading-snug text-destructive">
                              {application.rejectionReason}
                            </p>
                          ) : null}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`View ${application.storeName} application`}
                              title="View details"
                              onClick={() => setDetailsApplication(application)}
                            >
                              <Eye className="size-4" />
                            </Button>
                            {application.status === "pending" ? (
                              <>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-8 px-2.5 text-moss hover:border-moss/40 hover:bg-moss/8 hover:text-moss"
                                  onClick={() => setApproveTarget(application)}
                                >
                                  <Check className="size-3.5" />
                                  Approve
                                </Button>
                                <Button
                                  variant="destructive-outline"
                                  size="sm"
                                  className="h-8 px-2.5"
                                  onClick={() => setRejectTarget(application)}
                                >
                                  <X className="size-3.5" />
                                  Reject
                                </Button>
                              </>
                            ) : null}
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

      <ApplicationDetailsDialog
        application={detailsApplication}
        onOpenChange={(open) => {
          if (!open) setDetailsApplication(null);
        }}
      />

      <ConfirmDialog
        open={approveTarget !== null}
        onOpenChange={(open) => {
          if (!open) setApproveTarget(null);
        }}
        title="Approve this seller application?"
        description={
          approveTarget ? (
            <>
              Approving{" "}
              <span className="font-medium text-foreground">{approveTarget.storeName}</span>{" "}
              promotes{" "}
              <span className="font-medium text-foreground">
                {approveTarget.applicant?.name ?? "the applicant"}
              </span>{" "}
              from buyer to seller right away and unlocks the seller dashboard for them.
            </>
          ) : null
        }
        confirmLabel="Approve application"
        variant="brand"
        onConfirm={handleApprove}
      />

      <ReasonDialog
        open={rejectTarget !== null}
        onOpenChange={(open) => {
          if (!open) setRejectTarget(null);
        }}
        title="Reject this application?"
        description={
          rejectTarget
            ? `Explain what ${rejectTarget.storeName} needs to fix. The applicant will see this reason and can update their details and re-apply.`
            : ""
        }
        label="Reason for rejection"
        placeholder="For example: Add a portfolio link with work samples and describe the products you plan to sell."
        confirmLabel="Reject application"
        onSubmit={handleReject}
      />
    </div>
  );
}
