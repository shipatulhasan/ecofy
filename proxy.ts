import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { isStaffRole } from "@/lib/auth/permissions";
import { prisma } from "@/lib/db";
import { safeAdminCallbackUrl, safeCallbackUrl } from "@/lib/callback-url";
import { orderNumberSchema } from "@/lib/validations/orders";

/**
 * Proxy (runs on the Node.js runtime).
 *
 * - /quick/[slug]: the Product Quick View URL. Soft navigations from a product card
 *   are router fetches and must reach the intercepted modal route, so they pass
 *   through. A direct load (shared link, reload, crawler) is a document
 *   request with nothing to float over: 307 to the product page. The page at
 *   app/(shop)/quick/[slug] redirects too, but under Cache Components that one
 *   streams (200 + meta refresh), so this gives a real HTTP redirect.
 *
 * - /product/[slug]: a renamed product's old slug (SlugRedirect) gets a real 308 to
 *   the current URL on page loads. The page redirects too, but it streams (200 +
 *   client redirect), which crawlers don't treat as a move. One indexed lookup.
 *
 * - /blog/[slug]: same for a renamed post's old slug (POST SlugRedirect); unknown,
 *   draft and scheduled slugs get a real 404.
 *
 * - /shop?category=<old-slug>: a renamed category's old slug (CATEGORY SlugRedirect)
 *   gets a 308 to the same URL with the current slug, for the same reason.
 *
 * - Real 404s: these pages stream under Cache Components, so their notFound() can
 *   only send 200 + noindex. On page loads, an unknown product, an unknown
 *   ?category= and an order that isn't the visitor's are rewritten to an unmatched
 *   URL, which renders the storefront 404 (app/(shop)/not-found.tsx) with a 404
 *   status. One indexed lookup, beside the SlugRedirect one. The pages keep their
 *   own notFound() for soft navigations.
 *
 * - /account/** needs a session: signed-out visitors go to /sign-in?callbackUrl=….
 *
 * - /admin/** needs a STAFF or ADMIN session, except the admin auth pages
 *   (login, register, forgot/reset password). Anyone else, signed-in customers
 *   included, goes to /admin/login?callbackUrl=…. Staff already signed in skip
 *   /admin/login and /admin/register. Per-permission checks happen in the pages
 *   and in every admin action (lib/auth/permissions.ts).
 *
 * - /sign-in, /sign-up: signed-in users loading the page go to their callbackUrl
 *   (same-site only) or /account. Soft-navigation (RSC) fetches pass, for the Sign
 *   In sheet. Forgot/reset password stay reachable (a reset link works signed in too).
 *
 * This is the first line of defense only. The authoritative checks are
 * requireUser() / requireStaff() in the account and admin layouts, and every
 * server action re-checks the session itself.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;

  if (pathname.startsWith("/quick/")) {
    // Next strips its RSC headers before Proxy runs, so tell router fetches apart by
    // fetch metadata: page loads are `document`; router fetches/prefetches are `empty`.
    // No metadata at all (curl, crawlers) counts as a page load.
    const dest = request.headers.get("sec-fetch-dest");
    if (dest && dest !== "document") return NextResponse.next();
    const slug = pathname.slice("/quick/".length).split("/")[0] ?? "";
    return NextResponse.redirect(new URL(`/product/${slug}`, request.url), 307);
  }

  if (pathname.startsWith("/product/")) return productRedirect(request);

  if (pathname.startsWith("/blog/")) return pathname === "/blog/feed.xml" ? NextResponse.next() : postRedirect(request);

  if (pathname === "/shop") return categoryRedirect(request);

  if (pathname === "/admin" || pathname.startsWith("/admin/")) return adminGate(request);

  const isAuthPage = pathname === "/sign-in" || pathname === "/sign-up";
  // Protected areas skip the signed cookie cache (one Session lookup), so a revoked
  // session (password reset, sign out elsewhere) gets an HTTP redirect at once.
  const session = await auth.api.getSession({
    headers: request.headers,
    query: { disableCookieCache: !isAuthPage },
  });

  if (isAuthPage) {
    // Document loads only. RSC fetches of /sign-in come from the Sign In sheet
    // (@modal/(auth-sheet)): signing in there refreshes the current route, and a
    // redirect here would yank the visitor to /account instead of closing the sheet.
    if (!session || !isPageLoad(request)) return NextResponse.next();
    return NextResponse.redirect(new URL(safeCallbackUrl(searchParams.get("callbackUrl")), request.url));
  }

  if (!session) {
    const url = new URL("/sign-in", request.url);
    url.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }

  const order = /^\/account\/orders\/([^/]+)\/?$/.exec(pathname);
  if (order && isPageLoad(request)) {
    // Scoped by userId: another customer's order 404s exactly like a missing one.
    const number = orderNumberSchema.safeParse(decodeURIComponent(order[1]!));
    const mine =
      number.success &&
      (await prisma.order
        .findFirst({ where: { number: number.data, userId: session.user.id }, select: { id: true } })
        .catch(() => ({ id: "" }))); // DB hiccup: let the page decide
    if (!mine) return notFoundRewrite(request);
  }

  return NextResponse.next();
}

/** Document request (page load), as opposed to a router fetch / prefetch. No metadata (curl, crawlers) counts. */
function isPageLoad(request: NextRequest) {
  const dest = request.headers.get("sec-fetch-dest");
  return !dest || dest === "document";
}

/**
 * Render the storefront 404 with a real 404 status, keeping the URL. The target
 * matches no page, so the (shop) children slot falls to default.tsx → notFound()
 * before anything streams.
 */
function notFoundRewrite(request: NextRequest) {
  return NextResponse.rewrite(new URL("/__not-found", request.url));
}

async function productRedirect(request: NextRequest) {
  if (!isPageLoad(request)) return NextResponse.next(); // router fetches: the page handles it
  const slug = decodeURIComponent(request.nextUrl.pathname.slice("/product/".length).split("/")[0] ?? "");
  if (!/^[a-z0-9-]{1,120}$/.test(slug)) return notFoundRewrite(request);
  const [current, hit] = await Promise.all([
    // Same visibility as getProductPage: published with at least one variant.
    prisma.product
      .findUnique({ where: { slug }, select: { status: true, _count: { select: { variants: true } } } })
      .catch(() => undefined),
    prisma.slugRedirect
      .findUnique({ where: { kind_fromSlug: { kind: "PRODUCT", fromSlug: slug } }, select: { product: { select: { slug: true, status: true } } } })
      .catch(() => null),
  ]);
  if (current === undefined) return NextResponse.next(); // DB hiccup: let the page decide
  if (current?.status === "PUBLISHED" && current._count.variants > 0) return NextResponse.next();
  const product = hit?.product;
  if (!product || product.status !== "PUBLISHED" || product.slug === slug) return notFoundRewrite(request);
  const url = new URL(`/product/${product.slug}`, request.url);
  url.search = request.nextUrl.search;
  return NextResponse.redirect(url, 308);
}

/**
 * /blog/[slug] page loads: a live post passes; a renamed post's old slug gets a
 * real 308 (the page's own permanentRedirect streams as a 200); anything else
 * (unknown, draft, scheduled) gets the storefront 404 with a real 404 status (the
 * page's notFound() runs inside Suspense, after the 200 has been sent).
 */
async function postRedirect(request: NextRequest) {
  if (!isPageLoad(request)) return NextResponse.next(); // router fetches: the page handles it
  const slug = decodeURIComponent(request.nextUrl.pathname.slice("/blog/".length).split("/")[0] ?? "");
  if (!/^[a-z0-9-]{1,120}$/.test(slug)) return notFoundRewrite(request);
  const visible = (p: { status: string; publishedAt: Date | null } | null | undefined) =>
    !!p && p.status === "PUBLISHED" && !!p.publishedAt && p.publishedAt <= new Date();
  const [current, hit] = await Promise.all([
    prisma.post.findUnique({ where: { slug }, select: { status: true, publishedAt: true } }).catch(() => undefined),
    prisma.slugRedirect
      .findUnique({ where: { kind_fromSlug: { kind: "POST", fromSlug: slug } }, select: { post: { select: { slug: true, status: true, publishedAt: true } } } })
      .catch(() => null),
  ]);
  if (current === undefined) return NextResponse.next(); // DB hiccup: let the page decide
  if (visible(current)) return NextResponse.next();
  const post = hit?.post;
  if (!post || !visible(post) || post.slug === slug) return notFoundRewrite(request);
  const url = new URL(`/blog/${post.slug}`, request.url);
  url.search = request.nextUrl.search;
  return NextResponse.redirect(url, 308);
}

async function categoryRedirect(request: NextRequest) {
  if (!isPageLoad(request)) return NextResponse.next(); // router fetches: the page handles it
  const slug = request.nextUrl.searchParams.get("category");
  if (!slug) return NextResponse.next();
  if (!/^[a-z0-9-]{1,120}$/.test(slug)) return notFoundRewrite(request);
  const [current, hit] = await Promise.all([
    // Same visibility as getCategoryBySlug (visibleCategoryWhere in lib/queries/catalog.ts,
    // not imported: that module is "use cache" code).
    prisma.category
      .findFirst({ where: { slug, isActive: true, OR: [{ parentId: null }, { parent: { isActive: true } }] }, select: { id: true } })
      .catch(() => undefined),
    prisma.slugRedirect
      .findUnique({ where: { kind_fromSlug: { kind: "CATEGORY", fromSlug: slug } }, select: { category: { select: { slug: true } } } })
      .catch(() => null),
  ]);
  if (current !== null) return NextResponse.next(); // visible, or a DB hiccup: let the page decide
  const category = hit?.category;
  if (!category || category.slug === slug) return notFoundRewrite(request);
  const url = request.nextUrl.clone();
  url.searchParams.set("category", category.slug);
  url.searchParams.delete("page");
  return NextResponse.redirect(url, 308);
}

const ADMIN_PUBLIC = new Set(["/admin/login", "/admin/login/verify", "/admin/register", "/admin/forgot-password", "/admin/reset-password"]);
const ADMIN_SKIP_WHEN_SIGNED_IN = new Set(["/admin/login", "/admin/login/verify", "/admin/register"]);

async function adminGate(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const isPublic = ADMIN_PUBLIC.has(pathname);
  const session = await auth.api.getSession({
    headers: request.headers,
    query: { disableCookieCache: !isPublic },
  });
  const staff = session && isStaffRole(session.user.role);

  if (isPublic) {
    if (staff && ADMIN_SKIP_WHEN_SIGNED_IN.has(pathname)) {
      return NextResponse.redirect(new URL(safeAdminCallbackUrl(searchParams.get("callbackUrl")), request.url));
    }
    return NextResponse.next();
  }
  if (!staff) {
    const url = new URL("/admin/login", request.url);
    url.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/account/:path*",
    "/quick/:path*",
    "/product/:path*",
    "/blog/:slug",
    "/shop",
    "/sign-in",
    "/sign-up",
  ],
};
