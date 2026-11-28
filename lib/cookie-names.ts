/**
 * Cookie names. The store was renamed from "Ecomfy" to "Ecofy" (2026-11-28), so
 * every cookie moved from `ecomfy_*` to `ecofy_*`. Readers fall back to the old
 * name and writers delete it, so visitors keep their guest cart, wishlist and
 * settings across the rename.
 *
 * TODO(2027-12-01): drop the legacy names. By then every old cookie has expired
 * (the longest max-age is 365 days).
 */
export function cookieName(key: string) {
  return `ecofy_${key}`;
}

/** The pre-rename name of a cookie. Read as a fallback, deleted on write. */
export function legacyCookieName(key: string) {
  return `ecomfy_${key}`;
}

type CookieReader = { get(name: string): { value: string } | undefined };

/** The cookie's value under its current name, else under its legacy name. */
export function readCookie(store: CookieReader, key: string): string | undefined {
  return store.get(cookieName(key))?.value ?? store.get(legacyCookieName(key))?.value;
}
