import { cn } from "@/lib/utils";
import { Money } from "@/components/shared/money";

/**
 * "৳14.99 ৳20.99": price + struck-through compare-at (only when it is higher).
 * `app`: below laptop, the app card's look (designs/mobile/HomeFeed.dc.html): a bold
 * price over a small struck one (default size) or a smaller row (lg). Laptop+ unchanged.
 */
export function PriceTag({
  priceCents,
  compareAtCents,
  size = "default",
  app = false,
  className,
}: {
  priceCents: number;
  compareAtCents?: number | null;
  size?: "default" | "lg";
  app?: boolean;
  className?: string;
}) {
  const onSale = !!compareAtCents && compareAtCents > priceCents;
  const lg = size === "lg";
  return (
    <p
      className={cn(
        "flex flex-wrap items-baseline gap-x-0.5",
        app && !lg && "flex-col items-start laptop:flex-row laptop:items-baseline",
        app && lg && "gap-x-1.5 laptop:gap-x-0.5",
        className,
      )}
    >
      <span
        className={cn(
          "font-medium text-foreground",
          lg ? "text-h3 font-medium" : "text-lead",
          app && !lg && "text-[0.9375rem] leading-tight font-semibold laptop:text-lead laptop:leading-normal laptop:font-medium",
          app && lg && "text-base font-semibold laptop:text-h3 laptop:font-medium",
        )}
      >
        <Money cents={priceCents} />
      </span>
      {onSale && (
        <s
          className={cn(
            "text-muted-foreground",
            lg ? "text-h3 font-normal" : "text-lead",
            app && !lg && "text-[0.6875rem] leading-tight laptop:text-lead laptop:leading-normal",
            app && lg && "text-caption laptop:text-h3",
          )}
        >
          <span className="sr-only">was </span>
          <Money cents={compareAtCents} />
        </s>
      )}
    </p>
  );
}
