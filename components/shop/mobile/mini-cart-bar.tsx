"use client";

import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { Money } from "@/components/shared/money";
import { useCart } from "../cart/cart-provider";
import { isActive } from "../header-client";

/** Screens where the bar would duplicate the page itself. */
const HIDDEN_ON = ["/cart", "/checkout", "/sign-in", "/sign-up", "/forgot-password", "/reset-password"] as const;

/**
 * Mini-cart bar (designs/mobile/Main.dc.html), mobile/tablet only: "N items in
 * cart", the subtotal and "View cart" → /cart, floating 0.75rem above the tab bar
 * while the cart has items.
 *
 * - Reads the same optimistic store as the tab-bar badge, so it appears and
 *   updates the moment add to cart is pressed. After an add it re-keys and pops.
 *   Below laptop it replaces the mini-cart sheet (`openDrawer` in cart-provider.tsx).
 * - `--app-mini-cart` (app/globals.css) pads `body` by its height while it's in
 *   the DOM. CSS hides it while the keyboard is up and when the screen has its own
 *   StickyActionBar (PDP).
 */
export function MiniCartBar() {
  return (
    <Suspense fallback={null}>
      <RoutedMiniCartBar />
    </Suspense>
  );
}

function RoutedMiniCartBar() {
  const pathname = usePathname();
  const { ready, cart } = useCart();
  const { count, subtotalCents } = cart.totals;
  if (!ready || count === 0 || HIDDEN_ON.some((p) => isActive(pathname, p))) return null;

  return (
    <Link
      href="/cart"
      data-slot="mini-cart-bar"
      aria-label={`View cart: ${count} ${count === 1 ? "item" : "items"}`}
      className="press fixed inset-x-[max(0.75rem,env(safe-area-inset-left))] bottom-[calc(var(--app-bottom-nav)+var(--app-bottom-safe)+0.75rem)] z-30 flex h-14 items-center justify-between rounded-2xl bg-brand-deep pr-2 pl-4 text-primary-foreground shadow-lg laptop:hidden"
    >
      <span key={count} className="flex flex-col leading-tight motion-safe:animate-in motion-safe:zoom-in-95 motion-safe:duration-300">
        <span className="text-caption leading-tight text-primary-soft/85">
          {count} {count === 1 ? "item" : "items"} in cart
        </span>
        <Money cents={subtotalCents} className="text-base font-semibold" />
      </span>
      <span className="flex h-10 items-center gap-1.5 rounded-xl bg-primary px-4 text-copy font-semibold text-on-primary">
        View cart
        <ArrowRightIcon aria-hidden className="size-4 stroke-[2.2]" />
      </span>
    </Link>
  );
}
