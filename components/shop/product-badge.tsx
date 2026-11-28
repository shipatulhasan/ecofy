import { cn } from "@/lib/utils";

/** "Sale 50%" (sale token) / "Best Sale" (info token) / "Out of Stock" (dark) chips on product cards. */
export function ProductBadge({
  tone,
  app = false,
  children,
  className,
}: {
  tone: "sale" | "info" | "dark";
  /** Below laptop: the app card's small chip (10 design-px, semibold). */
  app?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm px-2 py-0.75 text-copy whitespace-nowrap",
        tone === "sale" && "bg-sale text-primary-foreground",
        tone === "info" && "bg-info text-info-foreground",
        tone === "dark" && "bg-foreground text-background",
        app &&
          "rounded-md px-1.75 py-0.5 text-[0.625rem] leading-normal font-semibold laptop:rounded-sm laptop:px-2 laptop:py-0.75 laptop:text-copy laptop:font-normal",
        className,
      )}
    >
      {children}
    </span>
  );
}
