import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/store/legal-page";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How PixelMart collects, uses, stores and protects personal information for buyers, sellers and visitors.",
};

const sections: LegalSection[] = [
  {
    heading: "Overview",
    paragraphs: [
      "PixelMart is a multi-vendor marketplace for digital products. This Privacy Policy explains what information we collect when you visit the storefront, create an account, buy a product, apply to become a seller or contact us, and how that information is used.",
      "By using PixelMart, you agree to the practices described here. If you do not agree, please do not use the marketplace.",
    ],
  },
  {
    heading: "Information we collect",
    bullets: [
      "Account details you provide: name, email address, profile photo URL or uploaded image, password (stored only as a secure hash by our authentication provider), phone number and bio.",
      "Seller application details: store name, store description, phone number, portfolio links and relevant experience.",
      "Order and payment details: products purchased, order totals and discounts, payment status, transaction reference and validation timestamps. Card details are entered on Stripe's hosted checkout and are never sent to or stored on PixelMart servers.",
      "Product content: listing descriptions, preview images, tags, file type and file size. Private product files are stored in a private storage bucket and served through short-lived signed links.",
      "Reviews you choose to publish, including the rating and comment associated with a verified purchase.",
      "Technical data needed to run and secure the service, such as session cookies, IP-derived request information for rate limiting and basic server logs.",
    ],
  },
  {
    heading: "How we use information",
    bullets: [
      "To create and secure your account, sign you in and keep sessions active across page reloads.",
      "To process orders, verify payment with our payment provider and deliver secure download links.",
      "To show approved product listings, creator storefronts and verified reviews to visitors.",
      "To review seller applications and moderate products, reviews and accounts.",
      "To calculate seller sales, commission and net earnings and to display role-appropriate dashboards.",
      "To prevent abuse, fraud, blocked-account activity and unauthorised access to files or dashboards.",
      "To respond to support, privacy and legal requests you send us.",
    ],
  },
  {
    heading: "Payments",
    paragraphs: [
      "Checkout is handled by Stripe in test mode during development and by Stripe's hosted checkout in production. PixelMart receives confirmation of payment status, amount, currency and transaction metadata from Stripe. We do not receive or store your full card number or card security code.",
    ],
  },
  {
    heading: "Storage and service providers",
    paragraphs: [
      "Account, catalogue, order, review and application records are stored in a MongoDB database. Authentication is provided by Better Auth with its own database collections. Product files are stored in a private Supabase Storage bucket and preview images may be hosted by third-party image services such as imgBB when a creator uploads an image.",
      "These providers process data on our behalf and only for the purposes described in this policy.",
    ],
  },
  {
    heading: "Cookies and sessions",
    paragraphs: [
      "PixelMart uses cookies and local storage strictly to keep you signed in, protect authenticated actions and remember your cart selections on your device. We do not use advertising cookies or sell personal information.",
    ],
  },
  {
    heading: "When we share information",
    bullets: [
      "Publicly: approved product listings show the seller's display name, profile image and bio; verified reviews show the reviewer's display name and profile image alongside the rating, comment and product. Email addresses and phone numbers are never shown publicly.",
      "With processors: payment, authentication, database and storage providers as described above.",
      "For safety and legal reasons: when required by law or when necessary to protect users, creators, the marketplace or the public.",
      "With your direction: for example, when you ask us to contact you or resolve an order issue.",
    ],
  },
  {
    heading: "Data retention and security",
    paragraphs: [
      "We keep account and order records for as long as needed to provide the marketplace, honour purchases, prevent fraud and meet legal or accounting obligations. Passwords are hashed, private product files are never exposed by direct public URL, and access tokens are verified on every protected request.",
      "No online service can guarantee absolute security. If you believe your account has been compromised, contact us immediately.",
    ],
  },
  {
    heading: "Your choices and rights",
    bullets: [
      "Update your name, profile photo, phone number and bio from your profile page at any time.",
      "Edit or delete reviews you have published for products you purchased.",
      "Ask us for access to, correction of or deletion of your personal information, subject to records we must keep for order integrity, fraud prevention or legal compliance.",
      "Contact us to raise a privacy question or complaint.",
    ],
  },
  {
    heading: "Children",
    paragraphs: [
      "PixelMart is not directed to children under 13, and we do not knowingly collect personal information from them. If you believe a child has created an account, please contact us so we can remove it.",
    ],
  },
  {
    heading: "Changes to this policy",
    paragraphs: [
      "We may update this policy as the marketplace evolves. When we make material changes, we will update the date shown on this page and, where appropriate, notify account holders by email.",
    ],
  },
  {
    heading: "Contact",
    paragraphs: [
      `For privacy questions or requests, email ${siteConfig.contact.email} with the subject line "Privacy request", or use the contact page to prepare a message.`,
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      description="What PixelMart collects, why we collect it, how it is protected and the choices you have over your information."
      updated="December 19, 2026"
      sections={sections}
    />
  );
}
