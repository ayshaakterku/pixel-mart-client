"use client";

import {
  ArrowRight,
  CircleCheck,
  Compass,
  FolderTree,
  Package,
  PlusCircle,
  ShieldCheck,
  Store,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { roleLabels } from "@/lib/site";
import type { UserRole } from "@/lib/types";

type QuickLink = {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
};

const copy: Record<
  UserRole,
  {
    title: string;
    blurb: string;
    primary: { label: string; href: string };
    links: QuickLink[];
  }
> = {
  buyer: {
    title: "Buyer dashboard",
    blurb:
      "Your purchases, downloads and reviews will live here as you start buying. In the meantime, explore the marketplace or apply to open your own storefront.",
    primary: { label: "Become a seller", href: "/become-seller" },
    links: [
      {
        title: "Become a seller",
        description:
          "Apply to open a storefront, then publish digital products after admin approval.",
        href: "/become-seller",
        icon: Store,
      },
      {
        title: "Explore products",
        description:
          "Browse approved templates, UI kits, illustrations, code and guides.",
        href: "/explore",
        icon: Compass,
      },
      {
        title: "Manage profile",
        description: "Keep your photo, contact details and bio up to date.",
        href: "/profile",
        icon: UserRound,
      },
    ],
  },
  seller: {
    title: "Seller dashboard",
    blurb:
      "Publish digital products, keep your listings up to date and track admin review. Sales, earnings and review analytics arrive with the full seller dashboard.",
    primary: { label: "Add product", href: "/dashboard/seller/products/add" },
    links: [
      {
        title: "My products",
        description:
          "See every listing, read rejection feedback and archive or delete products.",
        href: "/dashboard/seller/products",
        icon: Package,
      },
      {
        title: "Add product",
        description:
          "Create a listing with preview images, pricing and a private product file.",
        href: "/dashboard/seller/products/add",
        icon: PlusCircle,
      },
      {
        title: "Manage profile",
        description: "Update your public photo, bio and contact information.",
        href: "/profile",
        icon: UserRound,
      },
    ],
  },
  admin: {
    title: "Admin dashboard",
    blurb:
      "Review seller applications, moderate product submissions and keep categories organised. Every decision takes effect immediately across the marketplace.",
    primary: { label: "Review seller applications", href: "/dashboard/admin/sellers" },
    links: [
      {
        title: "Seller applications",
        description:
          "Approve pending stores to promote buyers to sellers, or reject with feedback.",
        href: "/dashboard/admin/sellers",
        icon: Store,
      },
      {
        title: "Products",
        description:
          "Approve, reject with a reason, archive or delete any product on PixelMart.",
        href: "/dashboard/admin/products",
        icon: ShieldCheck,
      },
      {
        title: "Categories",
        description:
          "Create categories, edit slugs and toggle which ones sellers can pick.",
        href: "/dashboard/admin/categories",
        icon: FolderTree,
      },
      {
        title: "Manage profile",
        description: "Update your own account photo, bio and contact details.",
        href: "/profile",
        icon: UserRound,
      },
    ],
  },
};

export function RoleWelcome() {
  const { user } = useAuth();
  if (!user) return null;

  const content = copy[user.role];

  return (
    <div className="space-y-6">
      <div className="surface-card space-y-4 p-6 md:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="brand">{roleLabels[user.role]}</Badge>
          <Badge variant={user.status === "active" ? "success" : "destructive"}>
            <CircleCheck className="size-3" />
            {user.status === "active" ? "Active" : "Blocked"}
          </Badge>
        </div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          {content.title}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Welcome back, <span className="font-medium text-foreground">{user.name}</span>.{" "}
          {content.blurb}
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Button asChild>
            <Link href={content.primary.href}>
              {content.primary.label}
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/profile">Manage profile</Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/explore">Explore products</Link>
          </Button>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Quick links
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {content.links.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={`${link.href}-${link.title}`}
                href={link.href}
                className="surface-card group flex h-full flex-col gap-3 p-5 transition-all hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-lift"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-brand/10 text-brand transition-colors group-hover:bg-brand group-hover:text-brand-foreground">
                  <Icon className="size-5" />
                </span>
                <div className="space-y-1">
                  <h3 className="font-display text-lg font-semibold tracking-tight">
                    {link.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {link.description}
                  </p>
                </div>
                <span className="mt-auto inline-flex items-center gap-1 pt-1 text-sm font-medium text-brand">
                  Open
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { label: "Signed in as", value: user.email },
          { label: "Role", value: roleLabels[user.role] },
          { label: "Account status", value: user.status === "active" ? "Active" : "Blocked" },
        ].map((item) => (
          <div key={item.label} className="surface-card p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {item.label}
            </p>
            <p className="mt-2 truncate text-sm font-semibold">{item.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
