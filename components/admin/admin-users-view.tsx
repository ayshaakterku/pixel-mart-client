"use client";

import {
  Ban,
  CircleCheck,
  Eye,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCog,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { EmptyState } from "@/components/dashboard/empty-state";
import { LoadError, TableSkeleton } from "@/components/dashboard/feedback";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { PaginationBar } from "@/components/dashboard/pagination-bar";
import { UserRoleBadge, UserStatusBadge } from "@/components/dashboard/status-badge";
import { useAuth } from "@/components/providers/auth-provider";
import { UserAvatar } from "@/components/store/user-avatar";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  blockAdminUser,
  changeAdminUserRole,
  getAdminUsers,
  unblockAdminUser,
} from "@/lib/dashboard-api";
import { formatDate } from "@/lib/catalog";
import type { AdminUser } from "@/lib/dashboard";
import { roleLabels } from "@/lib/site";
import type { PaginationMeta, UserRole, UserStatus } from "@/lib/types";

type RoleFilter = UserRole | "all";
type StatusFilter = UserStatus | "all";

const PAGE_LIMIT = 10;

const roleTabs: { value: RoleFilter; label: string }[] = [
  { value: "all", label: "All roles" },
  { value: "buyer", label: "Buyers" },
  { value: "seller", label: "Sellers" },
  { value: "admin", label: "Admins" },
];

function UserDetailsDialog({
  user,
  onOpenChange,
}: {
  user: AdminUser | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={user !== null} onOpenChange={(next) => (!next ? onOpenChange(false) : undefined)}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        {user ? (
          <>
            <DialogHeader>
              <DialogTitle className="font-display text-xl font-semibold tracking-tight">
                User details
              </DialogTitle>
              <DialogDescription>
                Read-only account overview. Roles and status are managed from the actions column.
              </DialogDescription>
            </DialogHeader>

            <div className="flex items-center gap-4">
              <UserAvatar name={user.name} image={user.image} className="size-14 text-lg" />
              <div className="min-w-0">
                <p className="truncate font-medium">{user.name}</p>
                <p className="truncate text-sm text-muted-foreground">{user.email}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <UserRoleBadge role={user.role} />
                  <UserStatusBadge status={user.status} />
                </div>
              </div>
            </div>

            <dl className="grid gap-3 rounded-2xl border border-border bg-background/60 p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted-foreground">Role</dt>
                <dd className="mt-0.5 font-medium">{roleLabels[user.role]}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Account status</dt>
                <dd className="mt-0.5 font-medium">
                  {user.status === "active" ? "Active" : "Blocked"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Joined</dt>
                <dd className="mt-0.5 font-medium">{formatDate(user.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Phone</dt>
                <dd className="mt-0.5 font-medium">{user.phone || "Not provided"}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-muted-foreground">Bio</dt>
                <dd className="mt-0.5 whitespace-pre-line text-sm leading-relaxed">
                  {user.bio || "No bio provided."}
                </dd>
              </div>
            </dl>

            {user.status === "blocked" ? (
              <p className="rounded-xl border border-destructive/25 bg-destructive/8 px-3 py-2 text-xs leading-5 text-destructive">
                Blocked accounts cannot perform any authenticated action, including downloading
                purchases or opening dashboards, until an admin unblocks them.
              </p>
            ) : null}
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function RoleChangeDialog({
  user,
  selectedRole,
  busy,
  isSelf,
  onRoleChange,
  onClose,
  onConfirm,
}: {
  user: AdminUser | null;
  selectedRole: UserRole;
  busy: boolean;
  isSelf: boolean;
  onRoleChange: (role: UserRole) => void;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog open={user !== null} onOpenChange={(next) => (!next && !busy ? onClose() : undefined)}>
      <DialogContent className="sm:max-w-md">
        {user ? (
          <>
            <DialogHeader>
              <DialogTitle className="font-display text-xl font-semibold tracking-tight">
                Change role for {user.name}?
              </DialogTitle>
              <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
                The new role takes effect immediately on their next request. Approving a seller
                application normally promotes buyers to sellers automatically.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-2">
              <Label htmlFor="admin-role-select">Account role</Label>
              <Select
                value={selectedRole}
                onValueChange={(value) => onRoleChange(value as UserRole)}
                disabled={busy}
              >
                <SelectTrigger id="admin-role-select" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="buyer">Buyer</SelectItem>
                  <SelectItem value="seller">Seller</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
              {selectedRole === "admin" ? (
                <p className="rounded-xl bg-muted/70 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
                  Admins can manage users, listings, orders and reviews across the whole
                  marketplace. Only promote people you trust.
                </p>
              ) : null}
              {isSelf ? (
                <p className="rounded-xl border border-gold/40 bg-gold/15 px-3 py-2 text-xs leading-relaxed text-gold-foreground">
                  This is your own account. Removing your admin role will immediately revoke your
                  access to the admin dashboard.
                </p>
              ) : null}
              <p className="text-xs leading-relaxed text-muted-foreground">
                The last active admin cannot be demoted or blocked. Promote another admin first.
              </p>
            </div>

            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" disabled={busy} onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="button"
                disabled={busy || selectedRole === user.role}
                onClick={onConfirm}
              >
                {busy ? <RefreshCw className="size-4 animate-spin" /> : <ShieldCheck className="size-4" />}
                {busy ? "Saving…" : "Save role"}
              </Button>
            </DialogFooter>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

export function AdminUsersView() {
  const { user: currentUser, refreshProfile } = useAuth();

  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [result, setResult] = useState<{
    key: string;
    items: AdminUser[];
    meta: PaginationMeta;
  } | null>(null);
  const [errorState, setErrorState] = useState<{ key: string; message: string } | null>(null);

  const [detailsUser, setDetailsUser] = useState<AdminUser | null>(null);
  const [roleTarget, setRoleTarget] = useState<AdminUser | null>(null);
  const [selectedRole, setSelectedRole] = useState<UserRole>("buyer");
  const [roleBusy, setRoleBusy] = useState(false);
  const [confirm, setConfirm] = useState<{
    type: "block" | "unblock";
    user: AdminUser;
  } | null>(null);

  const queryKey = `${roleFilter}|${statusFilter}|${debouncedSearch}|${page}|${reloadKey}`;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    const key = `${roleFilter}|${statusFilter}|${debouncedSearch}|${page}|${reloadKey}`;

    getAdminUsers({
      role: roleFilter === "all" ? undefined : roleFilter,
      status: statusFilter === "all" ? undefined : statusFilter,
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
          message: getApiErrorMessage(error, "Could not load users."),
        });
      });

    return () => {
      cancelled = true;
    };
  }, [roleFilter, statusFilter, debouncedSearch, page, reloadKey]);

  const isCurrent = result?.key === queryKey;
  const isError = errorState?.key === queryKey;
  const loading = !isCurrent && !isError;
  const items = isCurrent && result ? result.items : [];
  const meta = isCurrent && result ? result.meta : null;
  const searching = debouncedSearch !== "";
  const hasFilters = roleFilter !== "all" || statusFilter !== "all" || searching;

  function refreshAfterChange(leavesCurrentFilter: boolean) {
    if (leavesCurrentFilter && items.length === 1 && page > 1) {
      setPage(page - 1);
    } else {
      setReloadKey((value) => value + 1);
    }
  }

  function clearFilters() {
    setRoleFilter("all");
    setStatusFilter("all");
    setSearchInput("");
    setDebouncedSearch("");
    setPage(1);
  }

  async function handleSaveRole() {
    if (!roleTarget || roleBusy) return;
    const target = roleTarget;
    const nextRole = selectedRole;
    setRoleBusy(true);
    try {
      await changeAdminUserRole(target.id, nextRole);
      toast.success(`${target.name} is now ${roleLabels[nextRole].toLowerCase()}`);
      setRoleTarget(null);
      if (currentUser?.id === target.id) {
        await refreshProfile();
      }
      refreshAfterChange(roleFilter !== "all" && roleFilter !== nextRole);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not change this user's role."));
    } finally {
      setRoleBusy(false);
    }
  }

  async function handleConfirmStatusChange() {
    if (!confirm) return;
    const { type, user } = confirm;
    try {
      if (type === "block") {
        await blockAdminUser(user.id);
        toast.success(`${user.name} blocked`);
      } else {
        await unblockAdminUser(user.id);
        toast.success(`${user.name} unblocked`);
      }
      setConfirm(null);
      if (detailsUser?.id === user.id) setDetailsUser(null);
      const leavesFilter =
        type === "block"
          ? statusFilter === "active"
          : statusFilter === "blocked";
      refreshAfterChange(leavesFilter);
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          type === "block" ? "Could not block this user." : "Could not unblock this user.",
        ),
      );
    }
  }

  let emptyTitle = "No users found";
  let emptyDescription = "Registered PixelMart accounts will appear here.";

  if (searching) {
    emptyTitle = "No users match your search";
    emptyDescription =
      "Search matches names and email addresses. Try a different term or clear the filters.";
  } else if (roleFilter !== "all" || statusFilter !== "all") {
    emptyTitle = "No users match these filters";
    emptyDescription = "Try another role or account status to widen the list.";
  }

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Admin"
        title="Users"
        description="View every account, change roles among buyer, seller and admin, and block or unblock access. Changes apply immediately; the last active admin stays protected."
      />

      <div className="surface-card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border p-4 xl:flex-row xl:items-center xl:justify-between">
          <Tabs
            value={roleFilter}
            onValueChange={(value) => {
              setRoleFilter(value as RoleFilter);
              setPage(1);
            }}
          >
            <TabsList className="w-full justify-start overflow-x-auto sm:w-fit">
              {roleTabs.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value} className="px-3">
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="w-full sm:w-40">
              <Label htmlFor="admin-user-status-filter" className="sr-only">
                Filter by account status
              </Label>
              <Select
                value={statusFilter}
                onValueChange={(value) => {
                  setStatusFilter(value as StatusFilter);
                  setPage(1);
                }}
              >
                <SelectTrigger id="admin-user-status-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="blocked">Blocked</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search name or email…"
                aria-label="Search users"
                className="pl-9"
              />
            </div>
          </div>
        </div>

        {isError ? (
          <LoadError
            message={errorState?.message ?? "Could not load users."}
            onRetry={() => {
              setErrorState(null);
              setReloadKey((value) => value + 1);
            }}
          />
        ) : loading ? (
          <TableSkeleton rows={5} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Users}
            title={emptyTitle}
            description={emptyDescription}
            action={
              hasFilters ? (
                <Button variant="outline" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table className="min-w-[900px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((user) => {
                    const isSelf = currentUser?.id === user.id;
                    const blocked = user.status === "blocked";
                    return (
                      <TableRow key={user.id}>
                        <TableCell className="max-w-[300px]">
                          <div className="flex items-center gap-3">
                            <UserAvatar name={user.name} image={user.image} className="size-10" />
                            <div className="min-w-0">
                              <p className="flex items-center gap-1.5 truncate font-medium">
                                {user.name}
                                {isSelf ? (
                                  <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                                    You
                                  </span>
                                ) : null}
                              </p>
                              <p className="truncate text-xs text-muted-foreground">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <UserRoleBadge role={user.role} />
                        </TableCell>
                        <TableCell>
                          <UserStatusBadge status={user.status} />
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-muted-foreground">
                          {formatDate(user.createdAt)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-0.5">
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`View details for ${user.name}`}
                              title="View details"
                              onClick={() => setDetailsUser(user)}
                            >
                              <Eye className="size-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Change role for ${user.name}`}
                              title="Change role"
                              onClick={() => {
                                setRoleTarget(user);
                                setSelectedRole(user.role);
                              }}
                            >
                              <UserCog className="size-4" />
                            </Button>
                            {blocked ? (
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                className="text-moss hover:bg-moss/10 hover:text-moss"
                                aria-label={`Unblock ${user.name}`}
                                title="Unblock user"
                                onClick={() => setConfirm({ type: "unblock", user })}
                              >
                                <CircleCheck className="size-4" />
                              </Button>
                            ) : (
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                aria-label={
                                  isSelf
                                    ? "You cannot block your own account"
                                    : `Block ${user.name}`
                                }
                                title={
                                  isSelf
                                    ? "You cannot block your own account"
                                    : "Block user"
                                }
                                disabled={isSelf}
                                onClick={() => setConfirm({ type: "block", user })}
                              >
                                <Ban className="size-4" />
                              </Button>
                            )}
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

      <UserDetailsDialog
        user={detailsUser}
        onOpenChange={(open) => {
          if (!open) setDetailsUser(null);
        }}
      />

      <RoleChangeDialog
        user={roleTarget}
        selectedRole={selectedRole}
        busy={roleBusy}
        isSelf={Boolean(roleTarget && currentUser?.id === roleTarget.id)}
        onRoleChange={setSelectedRole}
        onClose={() => {
          if (!roleBusy) setRoleTarget(null);
        }}
        onConfirm={() => void handleSaveRole()}
      />

      <ConfirmDialog
        open={confirm !== null}
        onOpenChange={(open) => {
          if (!open) setConfirm(null);
        }}
        title={
          confirm?.type === "block"
            ? `Block ${confirm.user.name}?`
            : `Unblock ${confirm?.user.name ?? "user"}?`
        }
        description={
          confirm?.type === "block" ? (
            <>
              <span className="font-medium text-foreground">{confirm.user.name}</span> will be
              blocked immediately. They cannot buy, download, review, publish or open any dashboard
              until unblocked. Active sessions lose authenticated access on the next request.
            </>
          ) : (
            <>
              <span className="font-medium text-foreground">{confirm?.user.name}</span> will be able
              to sign in and use their {confirm ? roleLabels[confirm.user.role].toLowerCase() : ""}{" "}
              account again right away.
            </>
          )
        }
        confirmLabel={confirm?.type === "block" ? "Block user" : "Unblock user"}
        variant={confirm?.type === "block" ? "destructive" : "default"}
        onConfirm={handleConfirmStatusChange}
      />
    </div>
  );
}
