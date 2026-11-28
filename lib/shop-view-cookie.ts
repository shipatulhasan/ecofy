import "server-only";
import { cookies } from "next/headers";
import { cookieName, legacyCookieName, readCookie } from "@/lib/cookie-names";
import { isShopView, type ShopView } from "@/lib/shop-params";

/**
 * The mobile Shop listing's grid / list choice. `?view=` wins; this cookie remembers
 * the last choice so a plain /shop link opens in the same view. Display preference only.
 */
const COOKIE = cookieName("shop_view");
const LEGACY_COOKIE = legacyCookieName("shop_view");
const MAX_AGE = 60 * 60 * 24 * 365;

export async function readShopView(): Promise<ShopView | null> {
  const raw = readCookie(await cookies(), "shop_view");
  return isShopView(raw) ? raw : null;
}

/** Only callable from a Server Action or Route Handler. */
export async function writeShopView(view: ShopView) {
  const store = await cookies();
  store.delete(LEGACY_COOKIE);
  store.set(COOKIE, view, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}
