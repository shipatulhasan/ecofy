"use client";

import { Settings2Icon } from "lucide-react";
import { useId, useState } from "react";
import { blogContent } from "@/lib/config/blog";
import { cn } from "@/lib/utils";
import { FILTER_PILL } from "../listing/filter-sheet";

/**
 * Blog_List.jpg grid (laptop+): "Filter" pill above a 424 design-px sidebar, sort +
 * "N Results Found" above the 872 main column, 24 gap. The pill collapses the sidebar
 * (as on the Shop) and the posts widen to 3 columns (group-data-[sidebar=closed]/blog).
 * Below laptop only `main` renders here (the app header has search, chips and tags).
 * Children place themselves with [grid-area:toolbar] / [grid-area:main].
 */
export function BlogShell({ sidebar, children }: { sidebar: React.ReactNode; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  const asideId = useId();
  return (
    <div
      data-sidebar={open ? "open" : "closed"}
      className={cn(
        "group/blog-list grid grid-cols-[minmax(0,1fr)] [grid-template-areas:'toolbar'_'main'] laptop:gap-x-6 laptop:gap-y-8",
        "laptop:grid-cols-[26.5rem_minmax(0,1fr)] laptop:[grid-template-areas:'pill_toolbar'_'aside_main']",
        "laptop:data-[sidebar=closed]:grid-cols-[auto_minmax(0,1fr)] laptop:data-[sidebar=closed]:[grid-template-areas:'pill_toolbar'_'main_main']",
      )}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={asideId}
        onClick={() => setOpen((o) => !o)}
        className={cn(FILTER_PILL, "hidden self-center justify-self-start [grid-area:pill] laptop:inline-flex")}
      >
        {blogContent.filterButton}
        <Settings2Icon aria-hidden className="size-5" />
        <span className="sr-only">{open ? "(hide sidebar)" : "(show sidebar)"}</span>
      </button>
      <aside id={asideId} aria-label="Blog" className="hidden [grid-area:aside] laptop:block laptop:group-data-[sidebar=closed]/blog-list:hidden">
        {sidebar}
      </aside>
      {children}
    </div>
  );
}
