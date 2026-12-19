import {
  CreditCard,
  FolderTree,
  Heart,
  LayoutDashboard,
  MessageSquare,
  Package,
  PlusCircle,
  ReceiptText,
  ShoppingBag,
  Store,
  TrendingUp,
  UserRound,
  Users,
  Wallet,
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
        { label: "Wishlist", href: "/dashboard/buyer/wishlist", icon: Heart },
        { label: "Profile", href: "/dashboard/buyer/profile", icon: UserRound },
        { label: "Become a Seller", href: "/become-seller", icon: Store, external: true },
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
      ],
    },
    {
      label: "Performance",
      items: [
        { label: "Sales", href: "/dashboard/seller/sales", icon: TrendingUp },
        { label: "Earnings", href: "/dashboard/seller/earnings", icon: Wallet },
        { label: "Reviews", href: "/dashboard/seller/reviews", icon: MessageSquare },
      ],
    },
    {
      label: "Account",
      items: [{ label: "Profile", href: "/dashboard/seller/profile", icon: UserRound }],
    },
  ],
  admin: [
    {
      label: "Marketplace",
      items: [
        { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard, exact: true },
        { label: "Users", href: "/dashboard/admin/users", icon: Users },
        { label: "Seller Applications", href: "/dashboard/admin/sellers", icon: Store },
        { label: "Products", href: "/dashboard/admin/products", icon: Package },
        { label: "Categories", href: "/dashboard/admin/categories", icon: FolderTree },
        { label: "Orders", href: "/dashboard/admin/orders", icon: ReceiptText },
        { label: "Payments", href: "/dashboard/admin/payments", icon: CreditCard },
        { label: "Reviews", href: "/dashboard/admin/reviews", icon: MessageSquare },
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
