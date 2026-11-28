import type { StoreSettings } from "@/lib/checkout/settings";
import { appIcons } from "@/lib/config/pwa";

/**
 * schema.org Organization for the store, built from store settings (name, contact,
 * address, social profiles). `abs` makes site-relative URLs absolute.
 * Render with `jsonLdString()` (lib/seo/product-jsonld.ts).
 */
export function organizationJsonLd(store: StoreSettings["store"], abs: (path: string) => string) {
  const sameAs = Object.values(store.socialLinks).filter((v): v is string => Boolean(v));
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: store.name,
    url: abs("/"),
    logo: abs(store.logoUrl ?? appIcons.any512),
    ...(store.contactEmail && { email: store.contactEmail }),
    ...(store.contactPhone && { telephone: store.contactPhone }),
    ...(store.address && { address: { "@type": "PostalAddress", streetAddress: store.address } }),
    ...(store.contactPhone && {
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer service",
        telephone: store.contactPhone,
        ...(store.contactEmail && { email: store.contactEmail }),
      },
    }),
    ...(sameAs.length > 0 && { sameAs }),
  };
}
