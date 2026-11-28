import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getPublishedPostSlugs } from "@/lib/queries/blog";
import { getCategories } from "@/lib/queries/catalog";
import { getProductSitemap } from "@/lib/queries/sitemap";
import { shopHref } from "@/lib/shop-params";
import { absoluteUrl } from "@/lib/site-url";

/**
 * /sitemap.xml: static storefront pages, the blog and every published post, product
 * and visible category. All reads are cached (tags `posts` / `products` /
 * `categories`), so publishing updates it.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection(); // request-time so `next build` needs no DB; the reads are cached
  const [posts, products, categories] = await Promise.all([getPublishedPostSlugs(), getProductSitemap(), getCategories()]);
  const pages = ["/", "/shop", "/blog", "/about", "/contact"].map((path) => ({
    url: absoluteUrl(path),
    changeFrequency: (path === "/blog" ? "daily" : "weekly") as "daily" | "weekly",
    priority: path === "/" ? 1 : 0.8,
  }));
  return [
    ...pages,
    ...posts.map((p) => ({ url: absoluteUrl(`/blog/${p.slug}`), lastModified: p.updatedAt, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...products.map((p) => ({ url: absoluteUrl(`/product/${p.slug}`), lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...categories.map((c) => ({ url: absoluteUrl(shopHref({ category: c.slug })), changeFrequency: "weekly" as const, priority: 0.6 })),
  ];
}
