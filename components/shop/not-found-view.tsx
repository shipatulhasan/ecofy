import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Container } from "@/components/shared/container";
import { PageTransition } from "@/components/shared/page-transition";
import { PageAppHeader } from "@/components/shop/mobile/page-app-header";
import { Rail, RailItem } from "@/components/shared/rail";
import { StatusLink, StatusPage } from "@/components/shared/status-page";
import { SearchField } from "@/components/shop/search/search-field";
import { PageHero } from "@/components/shop/page-hero";
import { asset } from "@/lib/assets";
import { shopContent } from "@/lib/config/shop";
import { statusCopy } from "@/lib/config/status-pages";
import { getCategories } from "@/lib/queries/catalog";
import { getStoreSettings } from "@/lib/queries/settings";
import { laptopSizes } from "@/lib/image-sizes";
import { shopHref } from "@/lib/shop-params";

const t = statusCopy.notFound;

/**
 * "Page not found · <store>": not-found renders don't get the root layout's title
 * template, so it's applied here from Settings → SEO (cached, `settings` tag).
 * No robots entry: Next.js injects `noindex` on every not-found render.
 */
export async function notFoundMetadata(): Promise<Metadata> {
  const { seo } = await getStoreSettings();
  return { title: { absolute: seo.titleTemplate.replace("%s", t.metaTitle) } };
}

/**
 * The storefront 404 body (designs/screens/web/404 Error Page.png).
 *
 * - Laptop+: breadcrumb band, then the PNG's Info block, nothing else.
 * - Below laptop (app shell): no band; the illustration scales to the container,
 *   a full-width "Back to Home", then a search field and a rail of category chips
 *   so the visitor has somewhere to go.
 *
 * `extras={false}` for the lean root fallback (app/not-found.tsx): the root
 * not-found ships with every route, so it imports no client components (the search
 * field is one). Static: the chips come from the cached categories query and are
 * omitted if it fails.
 */
export function NotFoundView({ extras = true }: { extras?: boolean }) {
  return (
    <PageTransition>
      {extras && <PageAppHeader title="Page not found" />}
      <PageHero
        laptopOnly
        crumbs={[{ label: shopContent.crumbs.home, href: "/" }, { label: t.crumb }]}
      />
      <Container>
        <StatusPage
          media={<NotFoundIllustration alt={t.illustrationAlt} />}
          title={t.title}
          message={t.message}
          actions={<StatusLink href="/">{t.home}</StatusLink>}
        >
          {extras && (
            <div className="mt-10 flex w-full flex-col gap-6 text-left laptop:hidden">
              <section aria-labelledby="nf-search" className="flex flex-col gap-3">
                <h2 id="nf-search" className="text-h4">
                  {t.searchHeading}
                </h2>
                <SearchField />
              </section>
              <Suspense fallback={null}>
                <PopularCategoryChips />
              </Suspense>
            </div>
          )}
        </StatusPage>
      </Container>
    </PageTransition>
  );
}

/** The 404 illustration (a 2x crop of Figma node 460:39920, `pnpm assets:crop`). */
function NotFoundIllustration({ alt }: { alt: string }) {
  const art = asset("banners", "not-found");
  return (
    <Image
      src={art.url}
      width={art.width}
      height={art.height}
      alt={alt}
      preload
      sizes={`${laptopSizes(585)}, (width >= 48rem) 36.5rem, calc(100vw - 3rem)`}
      className="h-auto w-full max-w-[36.5625rem]"
    />
  );
}

async function PopularCategoryChips() {
  const categories = await getCategories().catch(() => null);
  if (!categories?.length) return null;
  return (
    <section aria-labelledby="nf-categories" className="flex flex-col gap-3">
      <h2 id="nf-categories" className="text-h4">
        {t.categoriesHeading}
      </h2>
      <Rail size="chip" aria-label={t.categoriesHeading} className="gap-2 py-1 tablet:gap-2">
        {categories.slice(0, 8).map((c) => (
          <RailItem key={c.id}>
            <Link
              href={shopHref({ category: c.slug })}
              transitionTypes={["nav-forward"]}
              // Same 36px chip as the Shop app header (CategoryChips), 44px hit area.
              className="press relative flex h-9 items-center rounded-full border border-border bg-background px-3.5 text-[0.8125rem] font-medium whitespace-nowrap text-foreground after:absolute after:inset-x-0 after:-inset-y-1"
            >
              {c.name}
            </Link>
          </RailItem>
        ))}
      </Rail>
    </section>
  );
}
