export const siteConfig = {
  name: "PixelMart",
  tagline: "A curated marketplace for digital craft.",
  description:
    "PixelMart is a multi-vendor marketplace where independent creators sell website templates, UI kits, source code, graphics, e-books and presentation templates — with secure checkout and instant downloads.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  contact: {
    email: "hello@pixelmart.market",
    phone: "+880 1700 000000",
    address: "Level 4, Banani, Dhaka 1213, Bangladesh",
  },
  socials: {
    x: "https://x.com/pixelmart",
    github: "https://github.com/pixelmart",
    linkedin: "https://www.linkedin.com/company/pixelmart",
  },
  nav: [
    { label: "Home", href: "/" },
    { label: "Explore Products", href: "/explore" },
    { label: "Become a Seller", href: "/become-seller" },
  ],
  footerLinks: {
    marketplace: [
      { label: "Explore Products", href: "/explore" },
      { label: "Compare Products", href: "/compare" },
      { label: "Become a Seller", href: "/become-seller" },
      { label: "About Us", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
    legal: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms & Conditions", href: "/terms" },
    ],
  },
} as const;

export type UserRole = "admin" | "seller" | "buyer";

export const roleDashboardPath: Record<UserRole, string> = {
  admin: "/dashboard/admin",
  seller: "/dashboard/seller",
  buyer: "/dashboard/buyer",
};

export const roleLabels: Record<UserRole, string> = {
  admin: "Admin",
  seller: "Seller",
  buyer: "Buyer",
};
