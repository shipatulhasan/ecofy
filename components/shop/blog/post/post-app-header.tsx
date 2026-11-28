import { ChevronLeftIcon } from "lucide-react";
import Link from "next/link";
import { blogContent } from "@/lib/config/blog";
import { PostShareButton } from "./post-share-button";

/**
 * Single post app header below laptop (no PNG; decision in DESIGN.md): back to the
 * blog · category · share. Replaces the site header (`[data-app-header]`), 3.75rem
 * + top safe area (`--app-header-h` in globals.css). Back goes to the parent list,
 * not history, so a deep link still has somewhere to go.
 */
export function PostAppHeader({ category, url, title }: { category: string; url: string; title: string }) {
  return (
    <header
      data-app-header="post"
      className="sticky top-0 z-40 border-b border-border bg-background/95 pt-[env(safe-area-inset-top)] backdrop-blur [view-transition-name:post-app-header] laptop:hidden"
    >
      <div className="flex h-15 items-center gap-1 pr-[max(0.5rem,env(safe-area-inset-right))] pl-[max(0.5rem,env(safe-area-inset-left))]">
        <Link
          href="/blog"
          transitionTypes={["nav-back"]}
          aria-label={blogContent.post.back}
          className="press grid size-11 shrink-0 place-items-center rounded-full text-foreground"
        >
          <ChevronLeftIcon aria-hidden className="size-5.5 stroke-2" />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col leading-tight">
          <p className="truncate text-lg font-semibold text-foreground">{blogContent.title}</p>
          <p className="truncate text-[0.6875rem] text-text-subtle">{category}</p>
        </div>
        <PostShareButton url={url} title={title} />
      </div>
    </header>
  );
}
