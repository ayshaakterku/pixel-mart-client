import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/store/legal-page";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "The terms that govern using PixelMart as a buyer, seller or visitor, including accounts, payments, licenses, reviews and moderation.",
};

const sections: LegalSection[] = [
  {
    heading: "Acceptance of these terms",
    paragraphs: [
      "These Terms & Conditions govern your access to and use of PixelMart, including the storefront, dashboards and any purchase or sale of digital products. By creating an account or using the marketplace, you agree to these terms. If you do not agree, do not use PixelMart.",
    ],
  },
  {
    heading: "Accounts and roles",
    bullets: [
      "Every new account starts as a buyer. Role and account status are controlled by PixelMart administrators and cannot be changed by editing a form or sending a request.",
      "You must provide accurate registration details and keep your login credentials private. You are responsible for activity under your account.",
      "Seller access is granted only after an administrator approves a seller application. Pending or rejected applicants do not receive seller features.",
      "We may block or restrict accounts that violate these terms, attempt to bypass role checks, publish unlawful content or abuse other users.",
    ],
  },
  {
    heading: "Marketplace role",
    paragraphs: [
      "PixelMart provides the platform that connects independent creators with buyers. Products are created and supplied by sellers, not by PixelMart. We review listings before they go live, but sellers remain responsible for the accuracy of their listings and for holding the rights needed to sell their files.",
    ],
  },
  {
    heading: "Buying products",
    bullets: [
      "Prices are shown in US dollars. The price charged is calculated by the server from the current database listing at checkout, together with any applicable discount shown on the product page.",
      "Payment is completed through Stripe's hosted checkout. An order is treated as paid only after PixelMart verifies the payment with Stripe.",
      "Digital products are delivered as downloads through short-lived signed links. You must be signed in as the buyer who owns the paid order to request a download.",
      "You may not share download links, resell files, or make products available to others except as permitted by the product's license.",
    ],
  },
  {
    heading: "Selling products",
    bullets: [
      "Approved sellers may submit digital products for review. PixelMart administrators may approve, reject with a reason, archive or remove listings.",
      "You must own or have the rights to every asset, preview, font, code library and trademark used in your listing.",
      "PixelMart charges a 10% commission on each paid sale; the seller's net is 90%. Earnings are recorded in the seller dashboard. Automated payouts are not offered by this version of the marketplace.",
      "Once a product has sales, deleting it may be blocked so that buyers keep access to their purchases; you may archive it instead.",
    ],
  },
  {
    heading: "Licenses and intellectual property",
    paragraphs: [
      "Unless a listing states otherwise, buying a digital product grants you a non-exclusive license to use the files for your own personal or commercial projects. You may not resell, redistribute or sublicense the product as a template, kit, asset pack or source-code product, whether modified or not.",
      "Product previews, descriptions, the PixelMart name, logo and site design remain the property of their respective owners and may not be copied without permission.",
    ],
  },
  {
    heading: "Reviews",
    bullets: [
      "Only buyers with a paid order for a product may review that product, and each buyer may leave one review per product.",
      "Sellers and administrators cannot review products, and sellers cannot review their own products.",
      "Reviews must reflect genuine experience. Administrators may remove reviews that are abusive, misleading, spam or unrelated to the product, keeping a moderation record.",
    ],
  },
  {
    heading: "Prohibited conduct",
    bullets: [
      "Attempting to access another user's account, orders, downloads or dashboard data.",
      "Tampering with prices, order totals, roles, statuses or payment confirmation requests.",
      "Uploading malware, stolen assets, illegal content or files you do not have rights to distribute.",
      "Scraping, overloading or attacking the service, or bypassing rate limits and authentication checks.",
    ],
  },
  {
    heading: "Payments, cancellations and refunds",
    paragraphs: [
      "Payments are processed by Stripe. If a checkout is cancelled or fails, the order is not treated as paid and no download access is granted. Because digital products are delivered instantly, refund requests are reviewed case by case; if a file is materially different from its description or you were charged in error, contact us and we will work with the seller to resolve it.",
    ],
  },
  {
    heading: "Availability and disclaimers",
    paragraphs: [
      "We work to keep PixelMart available and accurate, but the service is provided on an \"as is\" and \"as available\" basis. Listings, features and third-party integrations may change or be interrupted. Digital products are provided by sellers without warranties of fitness for a particular purpose beyond what applicable law requires.",
    ],
  },
  {
    heading: "Limitation of liability",
    paragraphs: [
      "To the extent permitted by law, PixelMart is not liable for indirect, incidental or consequential losses arising from use of the marketplace or reliance on a seller's product. Our total liability for a claim relating to a purchase is limited to the amount you paid for that product.",
    ],
  },
  {
    heading: "Suspension and termination",
    paragraphs: [
      "We may suspend or terminate access to the marketplace if these terms are breached or if needed to protect users, creators or the platform. Provisions about intellectual property, payments already due, disclaimers and liability survive termination.",
    ],
  },
  {
    heading: "Changes to these terms",
    paragraphs: [
      "We may update these terms as PixelMart evolves. The updated version will be posted on this page with a new date. Continuing to use the marketplace after changes take effect means you accept the revised terms.",
    ],
  },
  {
    heading: "Contact",
    paragraphs: [
      `Questions about these terms can be sent to ${siteConfig.contact.email}, or through the contact page.`,
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms & Conditions"
      description="The rules for buying, selling and participating in the PixelMart marketplace."
      updated="December 19, 2026"
      sections={sections}
    />
  );
}
