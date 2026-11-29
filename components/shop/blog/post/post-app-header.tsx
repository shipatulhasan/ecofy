import { PageAppHeader } from "@/components/shop/mobile/page-app-header";
import { blogContent } from "@/lib/config/blog";
import { PostShareButton } from "./post-share-button";

/**
 * Single post app header below laptop (no PNG; decision in DESIGN.md): back · "Blog"
 * + category · share. The "page" header variant (`data-app-header`, 3.75rem + top
 * safe area). Back goes back in history, or to /blog when the post was opened
 * directly.
 */
export function PostAppHeader({ category, url, title }: { category: string; url: string; title: string }) {
  return (
    <PageAppHeader
      title={blogContent.title}
      subtitle={category}
      backLabel={blogContent.post.back}
      backFallback="/blog"
      actions={<PostShareButton url={url} title={title} />}
    />
  );
}
