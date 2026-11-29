/**
 * Titles for the storefront auth screens, shared by the full pages
 * (app/(shop)/(auth)) and the bottom sheet (app/(shop)/@modal/(auth-sheet)).
 */
export const authCopy = {
  signIn: {
    crumb: "Login",
    title: "Sign In",
    subtitle: "Welcome back! Sign in to see your orders and checkout faster.",
  },
  signUp: {
    crumb: "Create Account",
    title: "Create Account",
    subtitle: "Save your cart and wishlist, and track every order.",
  },
  forgot: { crumb: "Forgot Password", title: "Forgot Password", subtitle: undefined },
  reset: { crumb: "Reset Password", title: "Reset Password", subtitle: undefined },
  sheetDescription: "Sign in or create an account without leaving this page.",
  signedIn: "Signed in. Welcome back!",
  signedUp: "Account created. Check your email to verify it.",
} as const;
