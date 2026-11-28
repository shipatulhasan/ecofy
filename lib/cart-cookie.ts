import "server-only";
import { cookies } from "next/headers";
import { cookieName, legacyCookieName, readCookie } from "@/lib/cookie-names";

/** Guest carts (signed-out visitors) are found by a random token in this httpOnly cookie. */
export const CART_COOKIE = cookieName("cart");
export const LEGACY_CART_COOKIE = legacyCookieName("cart");
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export async function readGuestCartToken(): Promise<string | null> {
  return readCookie(await cookies(), "cart") ?? null;
}

/** Only callable from a Server Action or Route Handler (cookies can't be set while rendering). */
export async function writeGuestCartToken(token: string) {
  const store = await cookies();
  store.delete(LEGACY_CART_COOKIE);
  store.set(CART_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}
