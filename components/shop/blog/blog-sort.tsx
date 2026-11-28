"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useId, useOptimistic, useTransition } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BLOG_SORT_LABELS, BLOG_SORTS, type BlogSort } from "@/lib/blog-params";
import { blogContent } from "@/lib/config/blog";
import { cn } from "@/lib/utils";

/** "Sort by: Latest ▾" (Blog_List.jpg). Rewrites ?sort= (page reset) with router.replace. */
export function BlogSort({ className }: { className?: string }) {
  const id = useId();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const raw = params.get("sort");
  const current: BlogSort = BLOG_SORTS.includes(raw as BlogSort) ? (raw as BlogSort) : "latest";
  const [value, setValue] = useOptimistic(current);
  const [, startTransition] = useTransition();

  function change(v: string) {
    const next = new URLSearchParams(params);
    if (v === "latest") next.delete("sort");
    else next.set("sort", v);
    next.delete("page");
    const qs = next.toString();
    startTransition(() => {
      setValue(v as BlogSort);
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  }

  return (
    <div className={cn("flex min-w-0 items-center gap-2", className)}>
      <label htmlFor={id} className="shrink-0 text-copy text-muted-foreground">
        {blogContent.sortLabel}
      </label>
      <Select value={value} onValueChange={change}>
        <SelectTrigger id={id} className="h-10.25 w-41.5 min-w-0 rounded-sm px-4 text-copy text-text-body">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" align="start">
          {BLOG_SORTS.map((s) => (
            <SelectItem key={s} value={s}>
              {BLOG_SORT_LABELS[s]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
