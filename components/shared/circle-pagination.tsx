import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import Link from "next/link";
import { pageWindow } from "@/lib/shop-params";
import { cn } from "@/lib/utils";

/**
 * Shop.png / Blog_List.jpg pagination: 36px circles, prev (muted when disabled),
 * current page in primary, "…" gaps, next (bordered). Real links (crawlable, work
 * without JS); they scroll back to the top. Window: current ±1 from tablet
 * (1 2 3 4 5 … 21), ±0 on mobile. Server component: `hrefFor` builds each page URL.
 */
export function CirclePagination({ page, totalPages, hrefFor }: { page: number; totalPages: number; hrefFor: (page: number) => string }) {
  if (totalPages <= 1) return null;
  const filters = { page, hrefFor };
  return (
    <nav aria-label="Pagination" className="flex justify-center">
      <ul className="flex items-center gap-1 tablet:gap-3">
        <li>
          <Step filters={filters} to={page - 1} disabled={page <= 1} label="Previous page">
            <ChevronLeftIcon aria-hidden className="size-5" />
          </Step>
        </li>
        <PageList filters={filters} items={pageWindow(page, totalPages, 0)} className="contents tablet:hidden" />
        <PageList filters={filters} items={pageWindow(page, totalPages, 1)} className="hidden tablet:contents" />
        <li>
          <Step filters={filters} to={page + 1} disabled={page >= totalPages} label="Next page">
            <ChevronRightIcon aria-hidden className="size-5" />
          </Step>
        </li>
      </ul>
    </nav>
  );
}

type Paging = { page: number; hrefFor: (page: number) => string };

const circle = "tap-target grid size-9 place-items-center rounded-full text-copy";

function PageList({ filters, items, className }: { filters: Paging; items: (number | "ellipsis")[]; className: string }) {
  return (
    <li className={className}>
      <ul className="contents">
        {items.map((n, i) =>
          n === "ellipsis" ? (
            <li key={`gap-${i}`} aria-hidden className={cn(circle, "text-text-body")}>
              …
            </li>
          ) : (
            <li key={n}>
              <Link
                href={filters.hrefFor(n)}
                aria-current={n === filters.page ? "page" : undefined}
                aria-label={`Page ${n}`}
                className={cn(
                  circle,
                  "press transition-colors",
                  n === filters.page
                    ? "bg-primary text-primary-foreground"
                    : "text-text-body hover:bg-secondary hover:text-brand-dark",
                )}
              >
                {n}
              </Link>
            </li>
          ),
        )}
      </ul>
    </li>
  );
}

function Step({
  filters,
  to,
  disabled,
  label,
  children,
}: {
  filters: Paging;
  to: number;
  disabled: boolean;
  label: string;
  children: React.ReactNode;
}) {
  if (disabled) {
    return (
      <span aria-disabled="true" aria-label={label} className={cn(circle, "bg-muted-strong text-muted-foreground")}>
        {children}
      </span>
    );
  }
  return (
    <Link
      href={filters.hrefFor(to)}
      aria-label={label}
      rel={to < filters.page ? "prev" : "next"}
      className={cn(circle, "press border border-border text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground")}
    >
      {children}
    </Link>
  );
}
