import type { Metadata } from "next";
import { Container } from "@/components/shared/container";
import { PageTransition } from "@/components/shared/page-transition";
import { PageAppHeader } from "@/components/shop/mobile/page-app-header";
import { AboutDelivery } from "@/components/shop/about/about-delivery";
import { AboutFeatures } from "@/components/shop/about/about-features";
import { AboutIntro } from "@/components/shop/about/about-intro";
import { TeamSection } from "@/components/shop/about/team-section";
import { PartnerLogos } from "@/components/shop/home/partner-logos";
import { Testimonials } from "@/components/shop/home/testimonials";
import { PageHero, breadcrumbJsonLd, type Crumb } from "@/components/shop/page-hero";
import { aboutContent as about } from "@/lib/config/about";
import { homeContent as home } from "@/lib/config/home";
import { getStoreSettings } from "@/lib/queries/settings";
import { organizationJsonLd } from "@/lib/seo/organization-jsonld";
import { jsonLdString } from "@/lib/seo/product-jsonld";
import { absoluteUrl } from "@/lib/site-url";

/**
 * About Us (designs/screens/web/About.png). Static: copy from lib/config/about.ts,
 * store details from the cached settings (cacheTag "settings"). The testimonials
 * band streams real reviews behind its own <Suspense> (as on Home).
 *
 * Laptop+ = PNG: breadcrumb band, 80 → intro, 80 → trust band, 80 → delivery,
 * flush team band, testimonials (100 / 100), partner logos (80 / 80).
 * Below laptop: the app screen (back button in the compact header, no band),
 * single-column sections with the image first, rails for team and testimonials.
 * Per-layer decisions: designs/DESIGN.md → "Per-screen layer decisions" → About.
 */
export async function generateMetadata(): Promise<Metadata> {
  const { store } = await getStoreSettings();
  const title = `${about.meta.title} | ${store.name}`;
  const image = about.intro.image;
  return {
    title: { absolute: title },
    description: about.meta.description,
    alternates: { canonical: "/about" },
    openGraph: {
      type: "website",
      url: "/about",
      siteName: store.name,
      title,
      description: about.meta.description,
      images: [{ url: image.url, width: image.width, height: image.height, alt: about.intro.imageAlt }],
    },
  };
}

const crumbs: Crumb[] = [{ label: "Home", href: "/" }, { label: about.meta.crumb }];

export default async function AboutPage() {
  const { store } = await getStoreSettings();
  return (
    <PageTransition>
      <PageAppHeader title="About us" />
      <PageHero crumbs={crumbs} jsonLd={breadcrumbJsonLd(crumbs, absoluteUrl)} laptopOnly />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(organizationJsonLd(store, absoluteUrl)) }} />
      <div className="flex flex-col gap-section pt-4 pb-section laptop:gap-0 laptop:pt-20 laptop:pb-0">
        <AboutIntro intro={about.intro} />
        <div className="laptop:mt-20">
          <AboutFeatures trust={about.trust} />
        </div>
        <div className="laptop:mt-20">
          <AboutDelivery delivery={about.delivery} />
        </div>
        <TeamSection team={about.team} />
        <Testimonials
          section={home.sections.testimonials}
          samples={home.testimonials}
          partners={home.partners}
          className="laptop:py-25"
        />
        {/* Below laptop the logos sit inside the testimonials band. */}
        <Container className="hidden laptop:block">
          <PartnerLogos partners={home.partners} className="laptop:py-20" />
        </Container>
      </div>
    </PageTransition>
  );
}
