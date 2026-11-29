import type { Metadata } from "next";
import { Container } from "@/components/shared/container";
import { PageTransition } from "@/components/shared/page-transition";
import { PageAppHeader } from "@/components/shop/mobile/page-app-header";
import { ContactForm } from "@/components/shop/contact/contact-form";
import { ContactInfoCard } from "@/components/shop/contact/contact-info-card";
import { StoreMap } from "@/components/shop/contact/store-map";
import { PageHero, breadcrumbJsonLd, type Crumb } from "@/components/shop/page-hero";
import { contactCopy } from "@/lib/config/contact";
import { getStoreSettings } from "@/lib/queries/settings";
import { absoluteUrl } from "@/lib/site-url";

/**
 * Contact (designs/screens/web/Contact.png). Fully static: store details come from
 * the cached settings (cacheTag "settings"); only the form is a client leaf.
 * Laptop+: info card 312 | 24 | form card 984, 80 above and below, full-bleed map.
 */
export const metadata: Metadata = {
  title: contactCopy.metaTitle,
  description: contactCopy.metaDescription,
  alternates: { canonical: "/contact" },
};

const crumbs: Crumb[] = [{ label: "Home", href: "/" }, { label: contactCopy.crumb }];

export default async function ContactPage() {
  const { store } = await getStoreSettings();
  return (
    <PageTransition>
      <PageAppHeader title="Contact us" />
      <PageHero crumbs={crumbs} jsonLd={breadcrumbJsonLd(crumbs, absoluteUrl)} laptopOnly />
      <Container className="grid gap-4 py-section tablet:gap-6 laptop:grid-cols-[19.5rem_1fr] laptop:py-20">
        <ContactInfoCard store={store} />
        <section
          aria-labelledby="contact-title"
          className="rounded-2xl border border-border bg-card p-5 tablet:p-8 laptop:rounded-lg laptop:border-0 laptop:px-12.5 laptop:pt-11 laptop:pb-12.5 laptop:shadow-dropdown"
        >
          <h1 id="contact-title" className="text-h3 text-foreground laptop:leading-[1.5]">
            {contactCopy.title}
          </h1>
          <p className="mt-2 text-copy text-muted-foreground laptop:max-w-[30.375rem]">{contactCopy.description}</p>
          <ContactForm />
        </section>
      </Container>
      <StoreMap address={store.address} />
    </PageTransition>
  );
}
