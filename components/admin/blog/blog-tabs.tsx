import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Posts | Comments switch at the top of the admin Blog pages (no PNG: the Customers
 * tab style). The comment count is the moderation queue.
 */
export function BlogTabs({ active, pending }: { active: "posts" | "comments"; pending?: number }) {
  const tab = (on: boolean) =>
    cn(
      "tap-target inline-flex h-10 items-center gap-2 rounded-lg px-4 text-copy font-medium transition-colors",
      on ? "bg-primary text-primary-foreground" : "text-text-body hover:bg-muted hover:text-foreground",
    );
  return (
    <nav aria-label="Blog" className="flex w-fit gap-1 rounded-xl bg-card p-1">
      <Link href="/admin/blog" aria-current={active === "posts" ? "page" : undefined} className={tab(active === "posts")}>
        Posts
      </Link>
      <Link href="/admin/blog/comments" aria-current={active === "comments" ? "page" : undefined} className={tab(active === "comments")}>
        Comments
        {pending ? (
          <span className={cn("grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-caption font-bold", active === "comments" ? "bg-card text-primary" : "bg-primary text-primary-foreground")}>
            {pending > 99 ? "99+" : pending}
          </span>
        ) : null}
      </Link>
    </nav>
  );
}
