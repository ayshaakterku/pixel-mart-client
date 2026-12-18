"use client";

import { ArrowUpRight, CircleCheck } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { roleDashboardPath, roleLabels } from "@/lib/site";
import type { UserRole } from "@/lib/types";

const copy: Record<UserRole, { title: string; blurb: string }> = {
  buyer: {
    title: "Buyer dashboard",
    blurb:
      "Your purchases, downloads, reviews and wishlist will live here. The full buyer dashboard is built in the dashboard phase on top of this protected route.",
  },
  seller: {
    title: "Seller dashboard",
    blurb:
      "Your products, sales, earnings and reviews will live here. The full seller dashboard is built in the dashboard phase on top of this protected route.",
  },
  admin: {
    title: "Admin dashboard",
    blurb:
      "Users, seller applications, products, orders, payments and reviews will be managed here. The full admin dashboard is built in the dashboard phase on top of this protected route.",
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
          <Badge variant="success">
            <CircleCheck className="size-3" />
            {user.status === "active" ? "Active" : "Blocked"}
          </Badge>
        </div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">{content.title}</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Welcome back, <span className="font-medium text-foreground">{user.name}</span>.{" "}
          {content.blurb}
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Button asChild>
            <Link href="/profile">Manage profile</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href={roleDashboardPath[user.role]}>
              Stay on {roleLabels[user.role].toLowerCase()} dashboard
              <ArrowUpRight className="size-4" />
            </Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/explore">Explore products</Link>
          </Button>
        </div>
      </div>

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
