import type { StoreSettings } from "@/lib/checkout/settings";
import type { PostDetail } from "@/lib/blog/types";
import { appIcons } from "@/lib/config/pwa";

/**
 * schema.org BlogPosting for a single post (headline, image, dates, author,
 * publisher = the store). Render with `jsonLdString()` (lib/seo/product-jsonld.ts).
 */
export function articleJsonLd(post: PostDetail, store: StoreSettings["store"], description: string, abs: (path: string) => string) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description,
    ...(post.image && { image: [abs(post.image.url)] }),
    datePublished: post.date,
    dateModified: post.updatedAt,
    author: { "@type": "Person", name: post.author },
    publisher: { "@type": "Organization", name: store.name, logo: { "@type": "ImageObject", url: abs(store.logoUrl ?? appIcons.any512) } },
    mainEntityOfPage: { "@type": "WebPage", "@id": abs(post.href) },
    articleSection: post.category.name,
    ...(post.tags.length > 0 && { keywords: post.tags.map((t) => t.name).join(", ") }),
    commentCount: post.comments,
  };
}
