import { Clock, LifeBuoy, Mail, MapPin, Phone, Store } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/store/contact-form";
import { PageHero } from "@/components/store/page-hero";
import { Reveal } from "@/components/motion/reveal";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with the PixelMart team for buyer support, seller questions, privacy requests or partnership ideas.",
};

const supportTopics = [
  {
    title: "Buyers & downloads",
    description:
      "Order or download trouble? Include the order reference and the product name so we can trace it quickly.",
    icon: LifeBuoy,
  },
  {
    title: "Sellers & applications",
    description:
      "Questions about store applications, product moderation or earnings? Tell us your storefront name.",
    icon: Store,
  },
  {
    title: "Privacy & legal",
    description:
      "Want a copy of your data, or have a question about our terms? Mention the request in the subject line.",
    icon: Mail,
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Talk to the PixelMart team."
        description="Questions about buying, selling, an order or privacy? Use the form to prepare an email, or reach us directly with the details below. We usually reply within one business day."
      />

      <section className="container-page grid gap-8 py-12 md:py-16 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-10">
        <Reveal className="space-y-5">
          <div className="surface-card p-6">
            <p className="eyebrow">Direct contact</p>
            <ul className="mt-5 space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                  <Mail aria-hidden="true" className="size-4" />
                </span>
                <div>
                  <p className="font-semibold text-foreground">Email</p>
                  <a
                    href={`mailto:${siteConfig.contact.email}`}
                    className="text-muted-foreground underline-offset-4 transition-colors hover:text-brand hover:underline"
                  >
                    {siteConfig.contact.email}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                  <Phone aria-hidden="true" className="size-4" />
                </span>
                <div>
                  <p className="font-semibold text-foreground">Phone</p>
                  <a
                    href={`tel:${siteConfig.contact.phone.replace(/\s+/g, "")}`}
                    className="text-muted-foreground underline-offset-4 transition-colors hover:text-brand hover:underline"
                  >
                    {siteConfig.contact.phone}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                  <MapPin aria-hidden="true" className="size-4" />
                </span>
                <div>
                  <p className="font-semibold text-foreground">Studio</p>
                  <p className="text-muted-foreground">{siteConfig.contact.address}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                  <Clock aria-hidden="true" className="size-4" />
                </span>
                <div>
                  <p className="font-semibold text-foreground">Support hours</p>
                  <p className="text-muted-foreground">Sunday to Thursday, 10:00–18:00 (GMT+6)</p>
                </div>
              </li>
            </ul>
          </div>

          <div className="surface-card p-6">
            <p className="text-sm font-semibold text-foreground">Faster answers</p>
            <ul className="mt-3 space-y-3 text-sm leading-6 text-muted-foreground">
              <li>
                Buying or downloading?{" "}
                <Link href="/explore" className="font-medium text-brand underline-offset-4 hover:underline">
                  Browse Explore
                </Link>{" "}
                or review your purchases from the buyer dashboard after signing in.
              </li>
              <li>
                Want to sell?{" "}
                <Link
                  href="/become-seller"
                  className="font-medium text-brand underline-offset-4 hover:underline"
                >
                  Read the seller guide
                </Link>{" "}
                and apply from your account.
              </li>
              <li>
                Need policies? Read our{" "}
                <Link href="/privacy" className="font-medium text-brand underline-offset-4 hover:underline">
                  Privacy Policy
                </Link>{" "}
                and{" "}
                <Link href="/terms" className="font-medium text-brand underline-offset-4 hover:underline">
                  Terms &amp; Conditions
                </Link>
                .
              </li>
            </ul>
          </div>
        </Reveal>

        <Reveal delay={0.08} className="space-y-6">
          <ContactForm />

          <div className="grid gap-4 sm:grid-cols-3">
            {supportTopics.map((topic) => {
              const Icon = topic.icon;
              return (
                <article key={topic.title} className="surface-card p-4">
                  <span className="inline-flex size-9 items-center justify-center rounded-xl bg-muted text-brand">
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                  <h2 className="mt-3 text-sm font-semibold text-foreground">{topic.title}</h2>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">{topic.description}</p>
                </article>
              );
            })}
          </div>
        </Reveal>
      </section>
    </>
  );
}
