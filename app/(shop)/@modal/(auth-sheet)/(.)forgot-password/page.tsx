import { AuthSheetHeading } from "@/components/shop/auth/auth-sheet";
import { ForgotPasswordForm } from "@/components/shop/auth/forgot-password-form";
import { authCopy } from "@/lib/config/auth-copy";

// The sheet renders its content only after the client-side laptop probe
// (auth-sheet.tsx), so dev instant-navigation validation would find it "dropped".
export const instant = false;

/** Forgot password in the bottom sheet: the same form as app/(shop)/(auth)/forgot-password. */
export default function ForgotPasswordSheet() {
  return (
    <>
      <AuthSheetHeading title={authCopy.forgot.title} />
      <ForgotPasswordForm />
    </>
  );
}
