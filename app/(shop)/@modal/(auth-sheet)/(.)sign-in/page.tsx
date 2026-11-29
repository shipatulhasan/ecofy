import { AuthSheetHeading } from "@/components/shop/auth/auth-sheet";
import { SignInForm } from "@/components/shop/auth/sign-in-form";
import { googleEnabled } from "@/lib/config/auth";
import { authCopy } from "@/lib/config/auth-copy";

// The sheet renders its content only after the client-side laptop probe
// (auth-sheet.tsx), so dev instant-navigation validation would find it "dropped".
export const instant = false;

/** Sign In in the bottom sheet: the same form as app/(shop)/(auth)/sign-in. */
export default function SignInSheet() {
  const t = authCopy.signIn;
  return (
    <>
      <AuthSheetHeading title={t.title} subtitle={t.subtitle} />
      <SignInForm googleEnabled={googleEnabled} />
    </>
  );
}
