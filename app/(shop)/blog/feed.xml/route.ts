import { connection } from "next/server";
import { getFeedPosts } from "@/lib/queries/blog";
import { getStoreSettings } from "@/lib/queries/settings";
import { blogContent } from "@/lib/config/blog";
import { absoluteUrl } from "@/lib/site-url";

/**
 * RSS 2.0 feed of the 20 newest published posts (/blog/feed.xml). Built from the
 * cached `posts` reads, so publishing a post (or the scheduled-publish cron)
 * refreshes it.
 */
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET() {
  await connection(); // request-time so `next build` needs no DB; the reads are cached
  const [posts, { store }] = await Promise.all([getFeedPosts(20), getStoreSettings()]);
  const items = posts
    .map((p) => {
      const url = absoluteUrl(p.href);
      return `    <item>
      <title>${esc(p.title)}</title>
      <link>${esc(url)}</link>
      <guid isPermaLink="true">${esc(url)}</guid>
      <pubDate>${new Date(p.date).toUTCString()}</pubDate>
      <dc:creator>${esc(p.author)}</dc:creator>
      <category>${esc(p.category.name)}</category>
      <description>${esc(p.excerpt)}</description>${
        p.image ? `\n      <enclosure url="${esc(absoluteUrl(p.image.url))}" type="image/png" length="0" />` : ""
      }
    </item>`;
    })
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${esc(`${store.name} ${blogContent.title}`)}</title>
    <link>${esc(absoluteUrl("/blog"))}</link>
    <description>${esc(blogContent.description)}</description>
    <language>en</language>
    <atom:link href="${esc(absoluteUrl("/blog/feed.xml"))}" rel="self" type="application/rss+xml" />${
      posts[0] ? `\n    <lastBuildDate>${new Date(posts[0].updatedAt).toUTCString()}</lastBuildDate>` : ""
    }
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
