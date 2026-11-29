"use client";

import Link from "next/link";
import { createContext, useContext } from "react";
import { SubmitButton } from "@/components/shared/form-field";
import { StickyActionBar } from "@/components/shared/sticky-action-bar";
import { cn } from "@/lib/utils";

/**
 * Where an auth form is shown: the full page (/sign-in typed, refreshed or shared)
 * or the bottom sheet over the current page (@modal/(auth-sheet), soft navigation).
 * The forms are the same components; only these pieces differ:
 *
 * - submit: on the page, an in-form button from laptop + a StickyActionBar below;
 *   in the sheet, one in-form button at every width (a fixed bar inside the
 *   transformed drawer would be positioned against the drawer);
 * - links between the steps: `replace` in the sheet, so one back closes it;
 * - success: the page follows the action's redirect; the sheet closes in place
 *   (useAuthSheetSuccess in auth-sheet.tsx).
 */
export type AuthSurface = "page" | "sheet";

const AuthSurfaceContext = createContext<AuthSurface>("page");

export function AuthSurfaceProvider({ value, children }: { value: AuthSurface; children: React.ReactNode }) {
  return <AuthSurfaceContext value={value}>{children}</AuthSurfaceContext>;
}

export function useAuthSurface(): AuthSurface {
  return useContext(AuthSurfaceContext);
}

/** Hidden field telling the action to return instead of redirect (sheet only). */
export function AuthSurfaceField() {
  const surface = useAuthSurface();
  return surface === "sheet" ? <input type="hidden" name="surface" value="sheet" /> : null;
}

type SubmitProps = { formId: string; pending: boolean; pendingLabel: string; children: React.ReactNode };

/** The submit button inside the <form>: laptop+ on the page, every width in the sheet. */
export function AuthInlineSubmit({ pending, pendingLabel, children }: Omit<SubmitProps, "formId">) {
  const sheet = useAuthSurface() === "sheet";
  return (
    <SubmitButton
      pending={pending}
      pendingLabel={pendingLabel}
      className={cn("mt-2 w-full laptop:mt-2", sheet ? "inline-flex" : "hidden laptop:inline-flex")}
    >
      {children}
    </SubmitButton>
  );
}

/** Below laptop on the full page: the submit in a StickyActionBar (none in the sheet). */
export function AuthStickySubmit({ formId, pending, pendingLabel, children }: SubmitProps) {
  if (useAuthSurface() === "sheet") return null;
  return (
    <StickyActionBar>
      <SubmitButton form={formId} pending={pending} pendingLabel={pendingLabel} className="w-full">
        {children}
      </SubmitButton>
    </StickyActionBar>
  );
}

/** A link to another auth step: replaces the history entry inside the sheet. */
export function AuthLink(props: React.ComponentProps<typeof Link>) {
  const sheet = useAuthSurface() === "sheet";
  return <Link replace={sheet} scroll={!sheet} {...props} />;
}
