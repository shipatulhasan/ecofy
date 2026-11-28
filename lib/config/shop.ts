/**
 * Shop listing copy (designs/screens/web/Shop.png). Catalog data (categories,
 * counts, tags, brands, price bounds) comes from the DB, never from here.
 */
import { asset } from "@/lib/assets";
import type { ShopSort } from "@/lib/shop-params";

export const shopContent = {
  title: "Shop",
  description: "Fresh fruit, vegetables and everyday groceries, delivered from local farms.",
  crumbs: { home: "Home", categories: "Categories", shop: "Shop" },
  sort: {
    label: "Sort by:",
    options: [
      { value: "latest", label: "Latest" },
      { value: "popular", label: "Popularity" },
      { value: "rating", label: "Top rated" },
      { value: "price-asc", label: "Price: Low to High" },
      { value: "price-desc", label: "Price: High to Low" },
      { value: "name", label: "Name: A to Z" },
    ] satisfies { value: ShopSort; label: string }[],
  },
  results: { suffix: "Results Found", singular: "Result Found" },
  /** Mobile app listing (designs/mobile/Shop.dc.html), below laptop only. */
  app: {
    allProducts: "All Products",
    all: "All",
    results: (n: number) => `${n} ${n === 1 ? "result" : "results"}`,
    sortPrefix: "Sort:",
    sortTitle: "Sort by",
    /** The sort sheet's rows (the desktop Select keeps `sort.options`, incl. Name). */
    sortOptions: [
      { value: "latest", label: "Latest" },
      { value: "popular", label: "Popularity" },
      { value: "price-asc", label: "Price: low to high" },
      { value: "price-desc", label: "Price: high to low" },
      { value: "rating", label: "Top rated" },
    ] satisfies { value: ShopSort; label: string }[],
    view: { label: "View", grid: "Grid view", list: "List view" },
    showResults: (n: number | null) => (n == null ? "Show results" : `Show ${n} ${n === 1 ? "result" : "results"}`),
    clear: "Clear",
    min: "Min",
    max: "Max",
    showing: (shown: number, total: number) => `Showing ${shown} of ${total} products`,
    loadMore: "Load more",
    loadError: "Couldn't load more products. Try again.",
    inStock: "In stock",
    outOfStock: "Out of stock",
    chooseOptions: (name: string) => `Choose options for ${name}`,
  },
  filters: {
    button: "Filter",
    sheetTitle: "Filters",
    showResults: "Show results",
    categories: "All Categories",
    price: "Price",
    priceLabel: "Price:",
    rating: "Rating",
    tags: "Popular Tag",
    brands: "Brands",
    availability: "Availability",
    inStock: "In stock only",
    active: "Active filters:",
    clearAll: "Clear all",
  },
  discount: {
    highlight: "79%",
    title: "Discount",
    subtitle: "on your first order",
    cta: { label: "Shop Now", href: "/shop?category=fresh-vegetables" },
    /** Mobile in-grid promo card link text. */
    mobileCta: "Shop now",
    image: asset("banners", "shop-discount-bg"),
  },
  saleProducts: "Sale Products",
  empty: {
    title: "No products match your filters",
    description: "Try removing a filter or widening the price range.",
    cta: "Clear filters",
  },
  notFound: {
    title: "Category not found",
    description: "This category doesn't exist or has been removed.",
    cta: "Browse all products",
  },
};

export type ShopContent = typeof shopContent;
