"use client";

import { HouseIcon, LayoutGridIcon, SearchIcon, ShoppingBagIcon, UserRoundIcon, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { cn } from "@/lib/utils";
import { CartCountBadge, isActive } from "../header-client";
import { useCart } from "../cart/cart-provider";
import { useShopState } from "../shop-state";

type Tab = { label: string; href: string; icon: LucideIcon; also?: readonly string[] };

const tabs: readonly Tab[] = [
  { label: "Home", href: "/", icon: HouseIcon },
  { label: "Shop", href: "/shop", icon: LayoutGridIcon, also: ["/product"] },
  { label: "Search", href: "/search", icon: SearchIcon },
  { label: "Cart", href: "/cart", icon: ShoppingBagIcon },
  { label: "Account", href: "/account", icon: UserRoundIcon, also: ["/wishlist", "/sign-in", "/sign-up"] },
];

/**
 * Routes that hide the tab bar: checkout and its result pages only (their "page"
 * header has the back button). Every other screen keeps it, auth pages included,
 * so no screen is a dead end (CLAUDE.md → App shell).
 */
const HIDDEN_ON = ["/checkout"] as const;

/**
 * Native-style tab bar, mobile/tablet only (`laptop:hidden`). Laptop and desktop use
 * the full header nav from the PNG. Design: designs/mobile/Main.dc.html.
 *
 * - Fixed to the bottom: 1px border + 0.375rem + 3.75rem tabs + max(0.875rem, home
 *   indicator). Translucent with a blur, anchored during page transitions.
 * - The active tab gets a soft green pill behind its icon (`primary-soft`) and
 *   `primary-strong` text; the Cart badge is the red bubble with a white ring.
 * - `body` gets matching bottom padding through `--app-bottom-nav`
 *   (app/globals.css), which is only set while this element is in the DOM.
 * - It hides itself while a text field has focus (on-screen keyboard), in CSS, and
 *   isn't rendered on checkout (and its result pages).
 * - The Cart badge reads the same optimistic store as the header and the mini-cart bar.
 */
export function BottomNav() {
  // The pathname is URL data: on dynamic routes (/product/[slug], /quick/[slug]) the
  // prerendered shell gets the bar without an active tab, and the highlight streams in.
  return (
    <Suspense fallback={<BottomNavBar pathname={null} />}>
      <ActiveBottomNav />
    </Suspense>
  );
}

function ActiveBottomNav() {
  const pathname = usePathname();
  if (HIDDEN_ON.some((p) => isActive(pathname, p))) return null;
  return <BottomNavBar pathname={pathname} />;
}

function BottomNavBar({ pathname }: { pathname: string | null }) {
  const { ready, cart } = useCart();
  const shop = useShopState();
  // Signed out → the Account tab links to /sign-in, which a soft navigation opens as
  // the Sign In bottom sheet over the current page (@modal/(auth-sheet)). Until the
  // session is known it stays /account.
  const accountHref = shop.ready && !shop.user ? "/sign-in" : "/account";

  return (
    <nav
      data-slot="bottom-nav"
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/94 pt-1.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] backdrop-blur-md select-none [view-transition-name:bottom-nav] laptop:hidden"
    >
      <ul className="mx-auto grid h-15 max-w-xl grid-cols-5 px-2 pr-[max(0.5rem,env(safe-area-inset-right))] pl-[max(0.5rem,env(safe-area-inset-left))]">
        {tabs.map(({ label, href, icon: Icon, also = [] }) => {
          const active = pathname !== null && [href, ...also].some((h) => isActive(pathname, h));
          const isCart = href === "/cart";
          const target = href === "/account" ? accountHref : href;
          return (
            <li key={href} className="flex">
              <Link
                href={target}
                prefetch
                aria-current={active ? "page" : undefined}
                aria-label={isCart && ready && cart.totals.count > 0 ? `Cart, ${cart.totals.count} items` : undefined}
                className={cn(
                  "tap-target press flex flex-1 flex-col items-center justify-center gap-0.75 text-[0.6875rem] leading-tight font-medium",
                  active ? "text-primary-strong" : "text-text-subtle",
                )}
              >
                <span
                  className={cn(
                    "relative flex h-7.5 w-13 items-center justify-center rounded-full transition-colors",
                    active && "bg-primary-soft",
                  )}
                >
                  <Icon aria-hidden className="size-5.5 stroke-2" />
                  {isCart && (
                    <CartCountBadge className="-top-0.75 right-1.5 min-w-4.5 border-2 border-background bg-sale px-1 leading-3.5 font-semibold" />
                  )}
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
