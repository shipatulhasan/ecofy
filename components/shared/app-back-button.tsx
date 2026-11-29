"use client";

import { ChevronLeftIcon, XIcon } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import { parentRoute } from "@/lib/navigation/parent-route";
import { cn } from "@/lib/utils";

/** Set once the visitor has navigated inside the app (fallback for browsers without the Navigation API). */
let navigatedInApp = false;

/**
 * Is there an earlier entry of THIS site to go back to? The Navigation API only lists
 * same-origin entries, so `canGoBack` is false after a deep link from elsewhere.
 * Without it, fall back to "has the visitor navigated in the app yet".
 */
function canGoBackInApp(): boolean {
  const nav = (window as unknown as { navigation?: { canGoBack?: unknown } }).navigation;
  if (typeof nav?.canGoBack === "boolean") return nav.canGoBack;
  return navigatedInApp;
}

/**
 * Back that never leaves the site: history back when there is in-app history,
 * otherwise the screen's parent route (lib/navigation/parent-route.ts).
 */
export function useAppBack(fallback?: string) {
  const router = useRouter();
  const pathname = usePathname();
  return () => {
    if (canGoBackInApp()) router.back();
    else router.push(fallback ?? parentRoute(pathname), { transitionTypes: ["nav-back"] });
  };
}

/**
 * Mounted once in the storefront layout: notes the first in-app navigation for
 * `canGoBackInApp()` in browsers without the Navigation API.
 */
export function NavigationTracker() {
  return (
    <Suspense fallback={null}>
      <PathnameWatcher />
    </Suspense>
  );
}

function PathnameWatcher() {
  const pathname = usePathname();
  const first = useRef(pathname);
  useEffect(() => {
    if (pathname !== first.current) navigatedInApp = true;
  }, [pathname]);
  return null;
}

/**
 * The 44px back (or close) button of the mobile app headers. `fallback` overrides
 * the parent route used when there's no history.
 */
export function AppBackButton({
  label = "Back",
  icon = "back",
  fallback,
  className,
}: {
  label?: string;
  icon?: "back" | "close";
  fallback?: string;
  className?: string;
}) {
  return (
    <Suspense fallback={<BackButtonShell label={label} icon={icon} className={className} />}>
      <ActiveBackButton label={label} icon={icon} fallback={fallback} className={className} />
    </Suspense>
  );
}

function ActiveBackButton(props: { label: string; icon: "back" | "close"; fallback?: string; className?: string }) {
  const back = useAppBack(props.fallback);
  return <BackButtonShell {...props} onClick={back} />;
}

function BackButtonShell({
  label,
  icon,
  className,
  onClick,
}: {
  label: string;
  icon: "back" | "close";
  className?: string;
  onClick?: () => void;
}) {
  const Icon = icon === "close" ? XIcon : ChevronLeftIcon;
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn("press grid size-11 shrink-0 place-items-center rounded-full text-foreground", className)}
    >
      <Icon aria-hidden className="size-5.5 stroke-2" />
    </button>
  );
}
