import type { Metadata } from "next";
import { PageTransition } from "@/components/shared/page-transition";
import { AuthScreen } from "@/components/shop/auth/auth-screen";
import { authCopy } from "@/lib/config/auth-copy";
import { SignUpForm } from "@/components/shop/auth/sign-up-form";
import { googleEnabled } from "@/lib/config/auth";

/** Create Account (designs/screens/web/Create_Account.png). */
export const metadata: Metadata = { title: "Create Account" };

export default function SignUpPage() {
  return (
    <PageTransition>
      <AuthScreen crumb={authCopy.signUp.crumb} title={authCopy.signUp.title} subtitle={authCopy.signUp.subtitle}>
        <SignUpForm googleEnabled={googleEnabled} />
      </AuthScreen>
    </PageTransition>
  );
}
