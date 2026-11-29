"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { PageAppHeader } from "@/components/shop/mobile/page-app-header";

/** Below-laptop header title for each /account screen (the layout renders one header for all). */
function accountTitle(pathname: string): string {
  const order = /^\/account\/orders\/([^/]+)$/.exec(pathname);
  if (order?.[1]) return `Order #${decodeURIComponent(order[1])}`;
  if (pathname.startsWith("/account/orders")) return "Order History";
  if (pathname.startsWith("/account/settings")) return "Settings";
  return "My Account";
}

/**
 * The account area's "page" app header (mobile/tablet). Lives in the account layout
 * so it sits full-bleed above the content grid; the title follows the pathname.
 * Back: history, else the parent (orders/[n] → orders → /account → /).
 */
export function AccountAppHeader() {
  return (
    <Suspense fallback={<PageAppHeader title="My Account" />}>
      <RoutedAccountAppHeader />
    </Suspense>
  );
}

function RoutedAccountAppHeader() {
  const pathname = usePathname();
  return <PageAppHeader title={accountTitle(pathname)} />;
}
