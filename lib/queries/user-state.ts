import "server-only";
import { getCurrentUser } from "@/lib/auth-guards";
import type { CartView } from "@/lib/cart/pricing";
import { prisma } from "@/lib/db";
import { readDeliveryArea } from "@/lib/delivery-area-cookie";
import { getCart } from "./cart";
import { getWishlistIds } from "./wishlist";

/**
 * Per-visitor storefront state (header cart, wishlist hearts + count, auth links,
 * the mobile header's "Deliver to" line). Request-time and never cached: callers
 * render inside <Suspense>.
 */
export type ShopUserState = {
  user: { name: string } | null;
  cart: CartView;
  wishlist: string[]; // product ids
  /** "Dhanmondi, Dhaka": the picker's choice (cookie), else the saved address's area + district, else null. */
  deliverTo: string | null;
};

export async function getShopUserState(): Promise<ShopUserState> {
  const user = await getCurrentUser();
  const [cart, wishlist, deliverTo] = await Promise.all([getCart(), getWishlistIds(), getDeliverTo(user?.id ?? null)]);
  return { user: user ? { name: user.name } : null, cart, wishlist, deliverTo };
}

async function getDeliverTo(userId: string | null): Promise<string | null> {
  // An explicit choice in the header picker wins over the saved address.
  const picked = await readDeliveryArea();
  if (picked) return `${picked.area}, ${picked.district}`;
  if (!userId) return null;
  // Shipping address first, then billing; the default one, else the latest edited.
  const address = await prisma.address.findFirst({
    where: { userId },
    orderBy: [{ kind: "desc" }, { isDefault: "desc" }, { updatedAt: "desc" }],
    select: { city: true, district: true },
  });
  return address ? [address.city.trim(), address.district].filter(Boolean).join(", ") : null;
}
