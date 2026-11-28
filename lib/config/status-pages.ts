/**
 * Copy for the 404 / error pages (designs/screens/web/404 Error Page.png).
 * The PNG's body text is lorem ipsum; it's replaced with real copy of the same length.
 */
export const statusCopy = {
  notFound: {
    metaTitle: "Page not found",
    crumb: "404 Error Page",
    title: "Oops! page not found",
    message: "The page you're looking for doesn't exist or has been moved. Let's get you back to fresh groceries.",
    home: "Back to Home",
    searchHeading: "Looking for something?",
    categoriesHeading: "Popular categories",
    illustrationAlt: "A confused shopper peeking through a giant green 404",
  },
  error: {
    metaTitle: "Something went wrong",
    title: "Something went wrong",
    message: "We couldn't load this page. Please try again, or head back to the home page.",
    retry: "Try again",
    home: "Back to Home",
  },
  admin: {
    caption: "404 · Not found",
    title: "This page doesn't exist",
    message: "The link may be broken, or the page may have been removed.",
    back: "Back to Dashboard",
  },
} as const;
