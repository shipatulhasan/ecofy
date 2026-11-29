import { AuthSheet } from "@/components/shop/auth/auth-sheet";

/**
 * Sign In / Create Account / Forgot password intercepted over the current page
 * (soft navigation: the tab bar's Account tab when signed out, "Sign in" prompts).
 * One layout = one drawer: moving between the three steps swaps the content inside
 * the open sheet. Direct loads render the full pages in app/(shop)/(auth).
 * Route groups and @slots aren't segments, so `(.)sign-in` matches /sign-in.
 */
export default function AuthSheetLayout({ children }: { children: React.ReactNode }) {
  return <AuthSheet>{children}</AuthSheet>;
}
