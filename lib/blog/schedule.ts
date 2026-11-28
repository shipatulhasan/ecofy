import "server-only";
import { prisma } from "@/lib/db";

/**
 * SCHEDULED posts whose publish time has passed → PUBLISHED. Run by the 5-minute
 * cron (/api/cron/expire-orders), which then expires the `posts` + `post:{slug}`
 * tags so the list, Home "Latest News", sitemap and RSS pick them up.
 */
export async function publishDuePosts(now = new Date()): Promise<string[]> {
  const due = await prisma.post.findMany({ where: { status: "SCHEDULED", publishedAt: { lte: now } }, select: { id: true, slug: true } });
  if (due.length === 0) return [];
  await prisma.post.updateMany({ where: { id: { in: due.map((p) => p.id) }, status: "SCHEDULED" }, data: { status: "PUBLISHED" } });
  return due.map((p) => p.slug);
}
