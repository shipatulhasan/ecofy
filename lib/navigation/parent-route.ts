/**
 * Where a mobile back button goes when there's no in-app history to go back to
 * (deep link, shared URL, refresh). One rule for every storefront screen
 * (CLAUDE.md → App shell: every mobile screen has an exit).
 * Safe to import from client and server code.
 */
export function parentRoute(pathname: string): string {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (/^\/account\/orders\/[^/]+$/.test(path)) return "/account/orders";
  if (path.startsWith("/account/")) return "/account";
  if (path.startsWith("/shop/") || path.startsWith("/product/") || path.startsWith("/quick/")) return "/shop";
  if (path.startsWith("/blog/")) return "/blog";
  if (path === "/forgot-password" || path === "/reset-password") return "/sign-in";
  return "/";
}
