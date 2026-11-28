/**
 * Home page marketing content (designs/screens/web/Home.png). Products and
 * categories come from the DB (lib/queries); everything here is static copy.
 *
 * Banner images are the text-free crops ("*-bg", scripts/crop-assets.ts) — the
 * copy below is rendered live on top of them.
 *
 * News posts live here (marked `sample: true`) until a Blog model exists.
 * Testimonials come from real reviews (getHomeTestimonials); the ones here are
 * marked samples, only used to fill up when there are fewer than 3 good reviews.
 */
import { asset, type Asset } from "@/lib/assets";

export type Cta = { label: string; href: string };

export type HeroMain = {
  title: string;
  saleLead: string;
  saleHighlight: string;
  subtitle: string;
  cta: Cta;
  image: Asset;
};

export type HeroSide = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  cta: Cta;
  image: Asset;
  tone: "light" | "dark";
};

export type Promo = {
  eyebrow: string;
  title: string;
  image: Asset;
  tone: "blue" | "dark" | "yellow";
  cta: Cta;
  /** Live countdown to the end of the current month (viewer's clock). */
  countdown?: "end-of-month";
  /** "Started at $79.99" */
  price?: { lead: string; value: string };
  /** "Up to [64% OFF]" */
  highlight?: { lead: string; value: string };
};

export type Partner = { name: string; image: Asset; hoverImage: Asset };
export type Feature = {
  title: string;
  description: string;
  icon: Asset;
  /** Below laptop: the app's shorter chip copy (designs/mobile/HomeFeed.dc.html). */
  app: { title: string; description: string };
};
export type Section = { title: string; viewAll?: Cta };

export type NewsPost = {
  /** SAMPLE CONTENT: there is no Blog model yet; replace these with real posts when it exists. */
  sample?: true;
  date: string; // ISO date; shown as "18 NOV"
  tag: string;
  author: string;
  comments: number;
  title: string;
  href: string;
  image: Asset;
};

export type Testimonial = {
  /** SAMPLE CONTENT: only shown to fill up when there are fewer than 3 real reviews. */
  sample?: true;
  quote: string;
  name: string;
  role: string;
  rating: number;
  /** null → initials avatar. */
  avatar: { url: string } | null;
};

export type HomeContent = {
  hero: { main: HeroMain; side: readonly [HeroSide, HeroSide] };
  features: readonly Feature[];
  sections: Record<
    | "popularCategories"
    | "popularProducts"
    | "hotDeals"
    | "featuredProducts"
    | "latestNews"
    | "testimonials"
    | "instagram",
    Section
  >;
  promos: readonly [Promo, Promo, Promo];
  hotDeals: { spotlightBadge: string; countdownLabel: string };
  discount: {
    eyebrow: string;
    highlight: string;
    title: string;
    description: string;
    cta: Cta;
    image: Asset;
  };
  news: readonly NewsPost[];
  testimonials: readonly Testimonial[];
  /** Logos rest gray; `hoverImage` is the brand-green state shown on hover. */
  partners: readonly Partner[];
  /** `handle`: the link label in the mobile heading (designs/mobile/HomeFeed.dc.html). */
  instagram: { href: string; handle: string; images: readonly Asset[] };
};

const shop: Cta = { label: "Shop now", href: "/shop" };
// SAMPLE CONTENT – shown only when there are fewer than 3 real 4–5★ reviews.
const sampleQuote = "[Sample review] Fresh produce, careful packing and delivery right on time. Replace with real reviews.";

export const homeContent = {
  hero: {
    main: {
      title: "Fresh & Healthy Organic Food",
      saleLead: "Sale up to",
      saleHighlight: "30% OFF",
      subtitle: "Free shipping on all your order.",
      cta: shop,
      image: asset("banners", "hero-main-bg"),
    },
    side: [
      {
        eyebrow: "Summer Sale",
        title: "75% OFF",
        subtitle: "Only Fruit & Vegetable",
        cta: { label: "Shop Now", href: "/shop?category=fresh-fruit" },
        image: asset("banners", "hero-sale-bg"),
        tone: "light",
      },
      {
        eyebrow: "Best Deal",
        title: "Special Products Deal of the Month",
        cta: { label: "Shop Now", href: "/shop" },
        image: asset("banners", "hero-deal-bg"),
        tone: "dark",
      },
    ],
  },
  features: [
    {
      title: "Free Shipping",
      description: "Free shipping on all your order",
      icon: asset("icons", "delivery-truck"),
      app: { title: "Free Shipping", description: "On all your order" },
    },
    {
      title: "Customer Support 24/7",
      description: "Instant access to Support",
      icon: asset("icons", "headphones"),
      app: { title: "Support 24/7", description: "Instant access" },
    },
    {
      title: "100% Secure Payment",
      description: "We ensure your money is save",
      icon: asset("icons", "shopping-bag"),
      app: { title: "100% Secure", description: "bKash · Card · COD" },
    },
    {
      title: "Money-Back Guarantee",
      description: "30 Days Money-Back Guarantee",
      icon: asset("icons", "package"),
      app: { title: "Money-Back", description: "30 days guarantee" },
    },
  ],
  sections: {
    popularCategories: { title: "Popular Categories", viewAll: { label: "View All", href: "/shop" } },
    popularProducts: { title: "Popular Products", viewAll: { label: "View All", href: "/shop" } },
    hotDeals: { title: "Hot Deals", viewAll: { label: "View All", href: "/shop?sort=deals" } },
    featuredProducts: { title: "Featured Products", viewAll: { label: "View All", href: "/shop" } },
    latestNews: { title: "Latest News" },
    testimonials: { title: "Client Testimonials" },
    instagram: { title: "Follow us on Instagram" },
  },
  promos: [
    {
      eyebrow: "Best Deals",
      title: "Sale of the Month",
      image: asset("banners", "promo-sale-of-month-bg"),
      tone: "blue",
      countdown: "end-of-month",
      cta: { label: "Shop Now", href: "/shop?sort=deals" },
    },
    {
      eyebrow: "85% Fat Free",
      title: "Low-Fat Meat",
      image: asset("banners", "promo-low-fat-meat-bg"),
      tone: "dark",
      price: { lead: "Started at", value: "$79.99" },
      cta: { label: "Shop Now", href: "/shop?category=meat-fish" },
    },
    {
      eyebrow: "Summer Sale",
      title: "100% Fresh Fruit",
      image: asset("banners", "promo-fresh-fruit-bg"),
      tone: "yellow",
      highlight: { lead: "Up to", value: "64% OFF" },
      cta: { label: "Shop Now", href: "/shop?category=fresh-fruit" },
    },
  ],
  hotDeals: { spotlightBadge: "Best Sale", countdownLabel: "Hurry up! Offer ends In:" },
  discount: {
    eyebrow: "Summer Sale",
    highlight: "37%",
    title: "OFF",
    description: "Free on all your order, Free Shipping and 30 days money-back guarantee",
    cta: { label: "Shop Now", href: "/shop" },
    image: asset("banners", "discount-bg"),
  },
  // SAMPLE CONTENT – replace when a Blog model exists.
  news: [
    {
      sample: true,
      date: "2026-11-18",
      tag: "Food",
      author: "Admin",
      comments: 65,
      title: "[Sample] Citrus season: how to pick the juiciest oranges",
      href: "/blog",
      image: asset("blog", "blog-1"),
    },
    {
      sample: true,
      date: "2026-01-29",
      tag: "Food",
      author: "Admin",
      comments: 65,
      title: "[Sample] Five quick breakfasts with fresh fruit",
      href: "/blog",
      image: asset("blog", "blog-2"),
    },
    {
      sample: true,
      date: "2026-02-21",
      tag: "Food",
      author: "Admin",
      comments: 65,
      title: "[Sample] Build a better salad in ten minutes",
      href: "/blog",
      image: asset("blog", "blog-3"),
    },
  ],
  testimonials: [
    { sample: true, quote: sampleQuote, name: "Robert Fox", role: "Customer", rating: 5, avatar: asset("avatars", "robert-fox") },
    { sample: true, quote: sampleQuote, name: "Dianne Russell", role: "Customer", rating: 5, avatar: asset("avatars", "dianne-russell") },
    { sample: true, quote: sampleQuote, name: "Eleanor Pena", role: "Customer", rating: 5, avatar: asset("avatars", "eleanor-pena") },
  ],
  partners: [
    { name: "Steps", image: asset("logos", "steps"), hoverImage: asset("logos", "steps-hover") },
    { name: "Mango", image: asset("logos", "mango"), hoverImage: asset("logos", "mango-hover") },
    { name: "Food Network", image: asset("logos", "food-network"), hoverImage: asset("logos", "food-network-hover") },
    { name: "Food.co.uk", image: asset("logos", "food"), hoverImage: asset("logos", "food-hover") },
    { name: "Book Off", image: asset("logos", "bookoff"), hoverImage: asset("logos", "bookoff-hover") },
    { name: "G Series", image: asset("logos", "g-series"), hoverImage: asset("logos", "g-series-hover") },
  ],
  instagram: {
    href: "https://instagram.com",
    handle: "@ecofy",
    images: [1, 2, 3, 4, 5, 6].map((n) =>
      asset("instagram", `instagram-${n}` as `instagram-${1 | 2 | 3 | 4 | 5 | 6}`),
    ),
  },
} as const satisfies HomeContent;
