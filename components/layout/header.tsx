"use client";

import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  ShoppingBag,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/brand/logo";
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
import { useCartCount } from "@/lib/cart";
import { roleDashboardPath, roleLabels, siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function CartCountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span
      aria-hidden="true"
      className="absolute -top-1.5 -right-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] leading-none font-semibold text-brand-foreground shadow-paper"
    >
      {count > 9 ? "9+" : count}
    </span>
  );
}

export function Header() {
  const pathname = usePathname();
  const { user, isLoading, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const cartCount = useCartCount();
  const canUseCart = user?.role === "buyer";

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const dashboardHref = user ? roleDashboardPath[user.role] : "/login";

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
      setMobileOpen(false);
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/75">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" aria-label={`${siteConfig.name} home`} className="shrink-0">
          <Logo />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {siteConfig.nav.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {link.label}
                {active ? (
                  <span className="absolute inset-x-3.5 -bottom-[17px] h-0.5 rounded-full bg-brand" />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {canUseCart ? (
            <Button variant="ghost" size="icon" asChild>
              <Link
                href="/cart"
                aria-label={
                  cartCount > 0
                    ? `Cart, ${cartCount} item${cartCount === 1 ? "" : "s"}`
                    : "Cart"
                }
                className="relative"
              >
                <ShoppingBag className="size-[18px]" />
                <CartCountBadge count={cartCount} />
              </Link>
            </Button>
          ) : null}

          {isLoading ? (
            <div className="flex items-center gap-2" aria-hidden="true">
              <div className="h-9 w-24 animate-pulse rounded-xl bg-muted" />
              <div className="size-9 animate-pulse rounded-full bg-muted" />
            </div>
          ) : user ? (
            <>
              <Button variant="outline" size="sm" asChild>
                <Link href={dashboardHref}>
                  <LayoutDashboard className="size-4" />
                  Dashboard
                </Link>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="Account menu"
                    className="flex items-center gap-2 rounded-xl p-1 pr-2 outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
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
                    <Link href={dashboardHref}>
                      <LayoutDashboard className="size-4" />
                      Dashboard
                    </Link>
                  </DropdownMenuItem>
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
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/login">Login</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/register">Register</Link>
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 md:hidden">
          {canUseCart ? (
            <Button variant="ghost" size="icon" asChild>
              <Link
                href="/cart"
                aria-label={
                  cartCount > 0
                    ? `Cart, ${cartCount} item${cartCount === 1 ? "" : "s"}`
                    : "Cart"
                }
                className="relative"
              >
                <ShoppingBag className="size-5" />
                <CartCountBadge count={cartCount} />
              </Link>
            </Button>
          ) : null}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[85vw] max-w-sm bg-background p-0">
              <SheetHeader className="border-b border-border px-5 py-4">
                <SheetTitle asChild>
                  <span>
                    <Logo />
                  </span>
                </SheetTitle>
                <SheetDescription className="sr-only">
                  Navigate PixelMart and manage your account.
                </SheetDescription>
              </SheetHeader>

              <div className="flex h-full flex-col gap-6 overflow-y-auto px-5 pb-8">
                <nav aria-label="Mobile" className="flex flex-col gap-1">
                  {siteConfig.nav.map((link) => (
                    <SheetClose asChild key={link.href}>
                      <Link
                        href={link.href}
                        className={cn(
                          "rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                          isActive(link.href)
                            ? "bg-brand/10 text-brand"
                            : "text-foreground hover:bg-muted",
                        )}
                      >
                        {link.label}
                      </Link>
                    </SheetClose>
                  ))}
                </nav>

                {isLoading ? (
                  <div className="space-y-3 border-t border-border pt-5" aria-hidden="true">
                    <div className="flex items-center gap-3">
                      <div className="size-10 animate-pulse rounded-full bg-muted" />
                      <div className="space-y-2">
                        <div className="h-3 w-28 animate-pulse rounded-full bg-muted" />
                        <div className="h-3 w-36 animate-pulse rounded-full bg-muted" />
                      </div>
                    </div>
                    <div className="h-10 w-full animate-pulse rounded-xl bg-muted" />
                  </div>
                ) : user ? (
                  <div className="space-y-3 border-t border-border pt-5">
                    <div className="flex items-center gap-3">
                      <Avatar size="lg">
                        {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
                        <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{user.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                    <SheetClose asChild>
                      <Button className="w-full" asChild>
                        <Link href={dashboardHref}>
                          <LayoutDashboard className="size-4" />
                          Go to Dashboard
                        </Link>
                      </Button>
                    </SheetClose>
                    <SheetClose asChild>
                      <Button variant="outline" className="w-full" asChild>
                        <Link href="/profile">
                          <UserRound className="size-4" />
                          Profile
                        </Link>
                      </Button>
                    </SheetClose>
                    <Button
                      variant="ghost"
                      className="w-full justify-start text-destructive hover:bg-destructive/10 hover:text-destructive"
                      disabled={signingOut}
                      onClick={() => void handleSignOut()}
                    >
                      <LogOut className="size-4" />
                      {signingOut ? "Signing out…" : "Logout"}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2 border-t border-border pt-5">
                    <SheetClose asChild>
                      <Button className="w-full" asChild>
                        <Link href="/login">Login</Link>
                      </Button>
                    </SheetClose>
                    <SheetClose asChild>
                      <Button variant="outline" className="w-full" asChild>
                        <Link href="/register">Register</Link>
                      </Button>
                    </SheetClose>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
