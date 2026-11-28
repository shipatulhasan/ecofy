import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/db";
import { CacheTags } from "@/lib/cache-tags";

/** Published product slugs for sitemap.xml (cached, tag `products`). */
export async function getProductSitemap(): Promise<{ slug: string; updatedAt: string }[]> {
  "use cache";
  cacheTag(CacheTags.products);
  cacheLife("hours");
  const rows = await prisma.product.findMany({
    where: { status: "PUBLISHED", deletedAt: null },
    orderBy: { updatedAt: "desc" },
    select: { slug: true, updatedAt: true },
  });
  return rows.map((r) => ({ slug: r.slug, updatedAt: r.updatedAt.toISOString() }));
}
