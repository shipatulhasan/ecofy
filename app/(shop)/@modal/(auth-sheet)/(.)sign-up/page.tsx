import { AuthSheetHeading } from "@/components/shop/auth/auth-sheet";
import { SignUpForm } from "@/components/shop/auth/sign-up-form";
import { googleEnabled } from "@/lib/config/auth";
import { authCopy } from "@/lib/config/auth-copy";

// The sheet renders its content only after the client-side laptop probe
// (auth-sheet.tsx), so dev instant-navigation validation would find it "dropped".
export const instant = false;

/** Create Account in the bottom sheet: the same form as app/(shop)/(auth)/sign-up. */
export default function SignUpSheet() {
  const t = authCopy.signUp;
  return (
    <>
      <AuthSheetHeading title={t.title} subtitle={t.subtitle} />
      <SignUpForm googleEnabled={googleEnabled} />
    </>
  );
}
