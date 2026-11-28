"use client";

import { XIcon } from "lucide-react";
import { useState } from "react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { cn } from "@/lib/utils";

/**
 * App-style bottom sheet (vaul Drawer with a drag handle). Use it below laptop for
 * filters, sort, variant pickers and the mini cart, instead of side sheets or modals.
 * The body scrolls and the footer clears the home indicator (bottom safe area).
 *
 * `trigger` is rendered as-is (asChild), so give it its own `laptop:hidden` when the
 * laptop layout uses something else. For "bottom sheet below laptop, side sheet
 * above", use <AdaptiveSheet>.
 *
 * App-screen options (designs/mobile/Shop.dc.html): `size="tall"` (90dvh, e.g. the
 * filter sheet), `closeButton` (× in the header row, divided from the body) and the
 * design's 40×5 handle (`appHandle`).
 */
export function BottomSheet({
  trigger,
  title,
  description,
  footer,
  closeOnLink = false,
  size = "auto",
  closeButton = false,
  appHandle = false,
  open: controlledOpen,
  onOpenChange,
  className,
  children,
}: {
  /** Omit when the sheet is opened from elsewhere (controlled `open`). */
  trigger?: React.ReactElement;
  title: React.ReactNode;
  /** Shown under the title. Without it, the title doubles as the screen-reader description. */
  description?: React.ReactNode;
  footer?: React.ReactNode;
  /** Close when a link inside is followed (e.g. a sort option). */
  closeOnLink?: boolean;
  /** "tall": a fixed 90dvh sheet whose body scrolls. */
  size?: "auto" | "tall";
  /** × button at the end of the header row. */
  closeButton?: boolean;
  /** The app design's handle: 40×5, 8px from the top. */
  appHandle?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  children: React.ReactNode;
}) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = onOpenChange ?? setUncontrolledOpen;

  const onClickCapture = closeOnLink
    ? (e: React.MouseEvent) => {
        if ((e.target as HTMLElement).closest("a[href]")) setOpen(false);
      }
    : undefined;

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      {trigger && <DrawerTrigger asChild>{trigger}</DrawerTrigger>}
      <DrawerContent
        className={cn(
          "max-h-[85dvh] pb-[env(safe-area-inset-bottom)]",
          size === "tall" && "h-[90dvh] max-h-[90dvh] data-[vaul-drawer-direction=bottom]:max-h-[90dvh]",
          appHandle && "rounded-t-3xl data-[vaul-drawer-direction=bottom]:rounded-t-3xl *:first:mt-2 *:first:h-1.25 *:first:w-10 *:first:bg-border",
          className,
        )}
        onClickCapture={onClickCapture}
      >
        <DrawerHeader
          className={cn(
            "px-gutter pt-3 pb-2 text-left",
            closeButton && "flex-row items-center justify-between gap-2 border-b border-border py-1 pr-2 pl-5",
          )}
        >
          {/* App sheets: left-aligned title (the drawer header centers bottom sheets by default). */}
          <div className={cn("flex min-w-0 flex-col gap-0.5", appHandle && "text-left")}>
            <DrawerTitle className="text-h4 text-foreground">{title}</DrawerTitle>
            {description ? (
              <DrawerDescription className="text-copy text-muted-foreground">{description}</DrawerDescription>
            ) : (
              <DrawerDescription className="sr-only">{title}</DrawerDescription>
            )}
          </div>
          {closeButton && (
            <DrawerClose aria-label="Close" className="press tap-target grid size-11 shrink-0 place-items-center rounded-full text-foreground">
              <XIcon aria-hidden className="size-5" />
            </DrawerClose>
          )}
        </DrawerHeader>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-gutter pb-4">{children}</div>
        {footer && <DrawerFooter className="border-t border-border px-gutter py-3">{footer}</DrawerFooter>}
      </DrawerContent>
    </Drawer>
  );
}

/** Wrap a button in the sheet's footer/body to close it ("Show 52 results"). */
export const BottomSheetClose = DrawerClose;
