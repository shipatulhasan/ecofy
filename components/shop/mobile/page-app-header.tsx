import { AppBackButton } from "@/components/shared/app-back-button";
import { cn } from "@/lib/utils";

/**
 * The "page" app header below laptop: back (or close) · title (+ subtitle) ·
 * optional actions. Every storefront screen without its own app header (Shop,
 * Blog and Post have theirs) renders it first, inside its <PageTransition>, so
 * every mobile screen has an exit (CLAUDE.md → App shell).
 *
 * `data-app-header="page"` hides the site header below laptop and sizes
 * `--app-header-h` (3.75rem + 1 hairline + top inset, app/globals.css). Sticky,
 * clears the status bar, `laptop:hidden` (laptop+ keeps the PNG header).
 *
 * Back: history back, else the parent route (lib/navigation/parent-route.ts) or
 * `backFallback`.
 */
export function PageAppHeader({
  title,
  subtitle,
  actions,
  backLabel,
  backFallback,
  backIcon,
  as: Title = "p",
  className,
}: {
  title: string;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  backLabel?: string;
  backFallback?: string;
  backIcon?: "back" | "close";
  /** `h1` when the page has no other visible heading below laptop. */
  as?: "p" | "h1";
  className?: string;
}) {
  return (
    <header
      data-app-header="page"
      className={cn(
        "sticky top-0 z-40 border-b border-border bg-background/95 pt-[env(safe-area-inset-top)] backdrop-blur [view-transition-name:page-app-header] laptop:hidden",
        className,
      )}
    >
      <div className="flex h-15 items-center gap-1 pr-[max(0.5rem,env(safe-area-inset-right))] pl-[max(0.5rem,env(safe-area-inset-left))]">
        <AppBackButton label={backLabel} fallback={backFallback} icon={backIcon} />
        <div className="flex min-w-0 flex-1 flex-col leading-tight">
          <Title className="truncate text-lg font-semibold text-foreground">{title}</Title>
          {subtitle && <p className="truncate text-[0.6875rem] text-text-subtle">{subtitle}</p>}
        </div>
        {actions}
      </div>
    </header>
  );
}
