import {
  FolderTree,
  LayoutDashboard,
  MessageSquare,
  Package,
  PlusCircle,
  ShoppingBag,
  Store,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import type { UserRole } from "@/lib/types";

export type DashboardNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Match only the exact path (used for overview and nested create routes). */
  exact?: boolean;
  /** Path prefixes that should NOT activate this item. */
  exclude?: string[];
  /** Renders an external-arrow marker in the sidebar. */
  external?: boolean;
};

export type DashboardNavGroup = {
  label: string;
  items: DashboardNavItem[];
};

export const dashboardNav: Record<UserRole, DashboardNavGroup[]> = {
  buyer: [
    {
      label: "Account",
      items: [
        { label: "Overview", href: "/dashboard/buyer", icon: LayoutDashboard, exact: true },
        { label: "Purchases", href: "/dashboard/buyer/purchases", icon: ShoppingBag },
        { label: "Reviews", href: "/dashboard/buyer/reviews", icon: MessageSquare },
        { label: "Become a Seller", href: "/become-seller", icon: Store, external: true },
        { label: "Profile", href: "/profile", icon: UserRound },
      ],
    },
  ],
  seller: [
    {
      label: "Store",
      items: [
        { label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard, exact: true },
        {
          label: "My Products",
          href: "/dashboard/seller/products",
          icon: Package,
          exclude: ["/dashboard/seller/products/add"],
        },
        {
          label: "Add Product",
          href: "/dashboard/seller/products/add",
          icon: PlusCircle,
          exact: true,
        },
        { label: "Profile", href: "/profile", icon: UserRound },
      ],
    },
  ],
  admin: [
    {
      label: "Marketplace",
      items: [
        { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard, exact: true },
        { label: "Seller Applications", href: "/dashboard/admin/sellers", icon: Store },
        { label: "Products", href: "/dashboard/admin/products", icon: Package },
        { label: "Categories", href: "/dashboard/admin/categories", icon: FolderTree },
      ],
    },
    {
      label: "Account",
      items: [{ label: "Profile", href: "/profile", icon: UserRound }],
    },
  ],
};

export function isNavActive(item: DashboardNavItem, pathname: string): boolean {
  if (pathname === item.href) return true;
  if (item.exact) return false;
  if (!pathname.startsWith(`${item.href}/`)) return false;
  return !(item.exclude ?? []).some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function findActiveNavItem(
  role: UserRole,
  pathname: string,
): DashboardNavItem | null {
  for (const group of dashboardNav[role]) {
    for (const item of group.items) {
      if (item.external) continue;
      if (isNavActive(item, pathname)) return item;
    }
  }
  return null;
}
