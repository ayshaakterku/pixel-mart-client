"use client";

import {
  ChevronDown,
  ExternalLink,
  LogOut,
  Menu,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { AuthGuard } from "@/components/auth/auth-guard";
import { Logo } from "@/components/brand/logo";
import {
  findActiveNavItem,
  dashboardNav,
  isNavActive,
  type DashboardNavItem,
} from "@/components/dashboard/nav-config";
import { useAuth } from "@/components/providers/auth-provider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { roleLabels } from "@/lib/site";
import type { PublicUser } from "@/lib/types";
import { cn } from "@/lib/utils";

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function SidebarContent({
  user,
  pathname,
  onNavigate,
  signingOut,
  onSignOut,
}: {
  user: PublicUser;
  pathname: string;
  onNavigate?: () => void;
  signingOut: boolean;
  onSignOut: () => void;
}) {
  return (
    <>
      <div className="flex h-16 shrink-0 items-center border-b border-sidebar-border px-5">
        <Link href="/" aria-label="PixelMart home" onClick={onNavigate}>
          <Logo inverted />
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5">
        <div className="mb-4 flex items-center gap-2 px-3">
          <span className="inline-flex items-center rounded-full bg-sidebar-primary/15 px-2.5 py-0.5 text-xs font-semibold text-sidebar-primary">
            {roleLabels[user.role]} workspace
          </span>
        </div>

        <nav aria-label={`${roleLabels[user.role]} dashboard`} className="space-y-5">
          {dashboardNav[user.role].map((group) => (
            <div key={group.label}>
              <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-sidebar-foreground/45">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <SidebarLink
                    key={item.href}
                    item={item}
                    active={isNavActive(item, pathname)}
                    onNavigate={onNavigate}
                  />
                ))}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="shrink-0 border-t border-sidebar-border p-3">
        <div className="flex items-center gap-3 rounded-xl px-2 py-2">
          <Avatar>
            {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
            <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-sidebar-foreground">{user.name}</p>
            <p className="truncate text-xs text-sidebar-foreground/55">{user.email}</p>
          </div>
        </div>
        <Button
          variant="ghost"
          className="mt-1 w-full justify-start text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          asChild
        >
          <Link href="/" onClick={onNavigate}>
            <ExternalLink className="size-4" />
            View storefront
          </Link>
        </Button>
        <Button
          variant="ghost"
          className="mt-0.5 w-full justify-start text-sidebar-foreground/75 hover:bg-destructive/25 hover:text-white"
          disabled={signingOut}
          onClick={onSignOut}
        >
          <LogOut className="size-4" />
          {signingOut ? "Signing out…" : "Logout"}
        </Button>
      </div>
    </>
  );
}

function SidebarLink({
  item,
  active,
  onNavigate,
}: {
  item: DashboardNavItem;
  active: boolean;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;
  const link = (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
        active
          ? "bg-sidebar-primary/15 text-sidebar-primary"
          : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
      )}
    >
      {active ? (
        <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-sidebar-primary" />
      ) : null}
      <Icon className="size-4 shrink-0" />
      <span className="truncate">{item.label}</span>
      {item.external ? <ExternalLink className="ml-auto size-3.5 opacity-60" /> : null}
    </Link>
  );

  return onNavigate ? <SheetClose asChild>{link}</SheetClose> : link;
}

function ShellChrome({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  if (!user) return null;

  const activeItem = findActiveNavItem(user.role, pathname);
  const pageTitle = activeItem?.label ?? "Dashboard";

  async function handleSignOut() {
    setSigningOut(true);
    try {
      setMobileOpen(false);
      await signOut();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:flex">
        <SidebarContent
          user={user}
          pathname={pathname}
          signingOut={signingOut}
          onSignOut={() => void handleSignOut()}
        />
      </aside>

      <div className="flex min-h-screen flex-col lg:pl-[260px]">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-md supports-[backdrop-filter]:bg-background/75 md:px-6 lg:px-8">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open dashboard menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="flex w-[280px] max-w-[85vw] flex-col gap-0 border-sidebar-border bg-sidebar p-0 text-sidebar-foreground"
            >
              <SheetHeader className="sr-only">
                <SheetTitle>Dashboard menu</SheetTitle>
                <SheetDescription>Navigate your PixelMart dashboard.</SheetDescription>
              </SheetHeader>
              <SidebarContent
                user={user}
                pathname={pathname}
                onNavigate={() => setMobileOpen(false)}
                signingOut={signingOut}
                onSignOut={() => void handleSignOut()}
              />
            </SheetContent>
          </Sheet>

          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              {roleLabels[user.role]} dashboard
            </p>
            <p className="truncate font-display text-lg font-semibold leading-tight tracking-tight">
              {pageTitle}
            </p>
          </div>

          <Button variant="outline" size="sm" className="hidden sm:inline-flex" asChild>
            <Link href="/">View storefront</Link>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Account menu"
                className="flex items-center gap-1.5 rounded-xl p-1 outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Avatar>
                  {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
                  <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                </Avatar>
                <ChevronDown className="size-4 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel className="space-y-0.5">
                <span className="block truncate text-sm font-semibold">{user.name}</span>
                <span className="block truncate text-xs font-normal text-muted-foreground">
                  {user.email}
                </span>
                <span className="mt-1 inline-flex rounded-full bg-brand/12 px-2 py-0.5 text-[11px] font-semibold text-brand">
                  {roleLabels[user.role]}
                </span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/profile">
                  <UserRound className="size-4" />
                  Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                disabled={signingOut}
                onSelect={(event) => {
                  event.preventDefault();
                  void handleSignOut();
                }}
              >
                <LogOut className="size-4" />
                {signingOut ? "Signing out…" : "Logout"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <ShellChrome>{children}</ShellChrome>
    </AuthGuard>
  );
}
