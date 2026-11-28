import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Centered status screen: the 404 (designs/screens/web/404 Error Page.png, "Info"
 * frame 612 wide) and the error pages derived from it. Laptop+ follows the PNG:
 * illustration 583×354, 32 → heading 40/48, 20 → copy 16/24 (max 612), 24 → pill.
 * Below laptop it's stacked with a full-width primary action.
 *
 * Usable from Server and Client Components (error.tsx), so it has no data reads.
 */
export function StatusPage({
  media,
  title,
  message,
  actions,
  children,
  className,
}: {
  media?: React.ReactNode;
  title: string;
  message: string;
  actions: React.ReactNode;
  /** Extra blocks under the actions (search + categories below laptop). */
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center py-8 text-center tablet:py-12 laptop:py-20", className)}>
      {media}
      <h1 className={cn("text-title text-foreground", media && "mt-6 laptop:mt-8")}>{title}</h1>
      <p className="mt-3 max-w-[38.25rem] text-lead text-muted-foreground laptop:mt-5">{message}</p>
      <div className="mt-6 flex w-full flex-col items-center gap-3 laptop:w-auto laptop:flex-row">{actions}</div>
      {children}
    </div>
  );
}

/**
 * Pill actions. Primary: `primary-strong` below laptop (white text, AA), the PNG's
 * `primary` from laptop (163×45 "Back to Home"). Full width below laptop (app shell).
 */
export function statusActionClass(variant: "primary" | "outline" = "primary") {
  return cn(
    "press tap-target inline-flex h-12 w-full items-center justify-center rounded-xl px-8 text-copy font-semibold whitespace-nowrap transition-colors laptop:w-auto laptop:h-[2.8125rem] laptop:rounded-full",
    variant === "primary"
      ? "bg-primary-strong text-primary-strong-foreground laptop:bg-primary laptop:text-primary-foreground laptop:hover:bg-brand-dark"
      : "border border-border bg-background text-foreground hover:border-primary hover:text-primary",
  );
}

export function StatusLink({
  href,
  children,
  variant,
}: {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "outline";
}) {
  return (
    <Link href={href} transitionTypes={["nav-back"]} className={statusActionClass(variant)}>
      {children}
    </Link>
  );
}
