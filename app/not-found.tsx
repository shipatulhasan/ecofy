import { Container } from "@/components/shared/container";
import { Logo } from "@/components/shared/logo";
import { NotFoundView, notFoundMetadata } from "@/components/shop/not-found-view";
import { SiteFooter } from "@/components/shop/site-footer";
import { getStoreSettings } from "@/lib/queries/settings";

/**
 * Root fallback: notFound() outside the storefront and the admin shell (the print
 * invoices, the admin auth pages). Unmatched URLs normally render the shop 404
 * (app/(shop)/not-found.tsx) inside the full chrome.
 *
 * Next.js sends the root not-found with every route and loads its Client
 * Components there, so this one stays server-only: a logo bar, the 404 body and
 * the (server) footer, no cart / tab bar.
 */
export const generateMetadata = notFoundMetadata;

export default async function RootNotFound() {
  const { store } = await getStoreSettings();
  return (
    <>
      <header className="border-b border-border bg-background pt-[env(safe-area-inset-top)]">
        <Container className="flex h-16 items-center laptop:h-[6.0625rem]">
          <Logo name={store.name} logoUrl={store.logoUrl} />
        </Container>
      </header>
      <main id="main" className="flex-1">
        <NotFoundView extras={false} />
      </main>
      <SiteFooter />
    </>
  );
}
