/**
 * About Us page copy (designs/screens/web/About.png). Store name / contact details
 * come from store settings, never from here.
 *
 * SAMPLE CONTENT: the PNG's copy is lorem ipsum. Every string marked `// SAMPLE`
 * (or in an object with `sample: true`) is placeholder text to replace with real copy.
 */
import { asset, type Asset } from "@/lib/assets";
import type { SocialNetwork } from "@/lib/config/site";

/** Icon keys for the trust features (mapped to lucide icons in AboutFeatures). */
export type AboutFeatureIcon = "leaf" | "support" | "feedback" | "payment" | "shipping" | "package";

export type AboutFeature = {
  title: string;
  description: string;
  icon: AboutFeatureIcon;
};

export type TeamMember = {
  /** SAMPLE CONTENT: the PNG's template staff; replace with the real team. */
  sample?: true;
  name: string;
  role: string;
  /** null → neutral initials placeholder. */
  photo: Asset | null;
  social: readonly { network: SocialNetwork; href: string }[];
};

export type AboutContent = {
  meta: { title: string; description: string; crumb: string };
  intro: { title: string; body: string; image: Asset; imageAlt: string };
  trust: { title: string; body: string; image: Asset; features: readonly AboutFeature[] };
  delivery: {
    title: string;
    body: string;
    checklist: readonly string[];
    cta: { label: string; href: string };
    image: Asset;
    imageAlt: string;
  };
  team: { title: string; body: string; members: readonly TeamMember[] };
};

export const aboutContent = {
  meta: {
    title: "About Us",
    description:
      "Ecofy is a 100% trusted organic food store: fresh fruit, vegetables and groceries delivered to your door, with 24/7 support and secure payment.",
    crumb: "About Us",
  },
  intro: {
    // SAMPLE: the PNG uses the same headline here and in the trust band below.
    title: "100% Trusted Organic Food Store",
    // SAMPLE (lorem ipsum)
    body: "Morbi porttitor ligula in nunc varius sagittis. Proin dui nisi, laoreet ut tempor ac, cursus vitae eros. Cras quis ultricies elit. Proin ac lectus arcu. Maecenas aliquet vel tellus at accumsan. Donec a eros non massa vulputate ornare. Vivamus ornare commodo ante, at commodo felis congue vitae.",
    image: asset("banners", "about-intro"),
    imageAlt: "A smiling farmer holding a basket of fresh vegetables",
  },
  trust: {
    // SAMPLE: duplicate of the intro headline in the PNG.
    title: "100% Trusted Organic Food Store",
    // SAMPLE (lorem ipsum)
    body: "Pellentesque a ante vulputate leo porttitor luctus sed eget eros. Nulla et rhoncus neque. Duis non diam eget est luctus tincidunt a a mi. Nulla eu eros consequat tortor tincidunt feugiat.",
    image: asset("banners", "about-farmer"),
    // Titles as in the PNG ("Sucure" fixed); "100% Organic food" appears twice there.
    features: [
      { title: "100% Organic food", description: "100% healthy & Fresh food.", icon: "leaf" },
      { title: "Great Support 24/7", description: "Instant access to Contact", icon: "support" },
      { title: "Customer Feedback", description: "Our happy customer", icon: "feedback" },
      { title: "100% Secure Payment", description: "We ensure your money is safe", icon: "payment" },
      { title: "Free Shipping", description: "Free shipping with discount", icon: "shipping" },
      { title: "100% Organic Food", description: "100% healthy & Fresh food.", icon: "package" }, // SAMPLE: duplicate of the first
    ],
  },
  delivery: {
    title: "We Delivered, You Enjoy Your Order.",
    // SAMPLE (lorem ipsum)
    body: "Ut suscipit egestas suscipit. Sed posuere pellentesque nunc, ultrices consectetur velit dapibus eu. Mauris sollicitudin dignissim diam, ac mattis eros accumsan rhoncus. Curabitur auctor bibendum nunc eget elementum.",
    // SAMPLE (lorem ipsum)
    checklist: [
      "Sed in metus pellentesque.",
      "Fusce et ex commodo, aliquam nulla efficitur, tempus lorem.",
      "Maecenas ut nunc fringilla erat varius.",
    ],
    cta: { label: "Shop Now", href: "/shop" },
    image: asset("banners", "about-delivery"),
    imageAlt: "A delivery rider carrying a crate of groceries",
  },
  team: {
    title: "Our Awesome Team",
    // SAMPLE (lorem ipsum)
    body: "Pellentesque a ante vulputate leo porttitor luctus sed eget eros. Nulla et rhoncus neque. Duis non diam eget est luctus tincidunt a a mi.",
    // SAMPLE: names, roles, photos and profile links are the template's.
    members: [
      {
        sample: true,
        name: "Jenny Wilson",
        role: "Ceo & Founder",
        photo: asset("team", "jenny-wilson"),
        social: [
          { network: "facebook", href: "https://facebook.com" },
          { network: "twitter", href: "https://twitter.com" },
          { network: "pinterest", href: "https://pinterest.com" },
          { network: "instagram", href: "https://instagram.com" },
        ],
      },
      {
        sample: true,
        name: "Jane Cooper",
        role: "Worker",
        photo: asset("team", "jane-cooper"),
        social: [
          { network: "facebook", href: "https://facebook.com" },
          { network: "twitter", href: "https://twitter.com" },
          { network: "pinterest", href: "https://pinterest.com" },
          { network: "instagram", href: "https://instagram.com" },
        ],
      },
      {
        sample: true,
        name: "Cody Fisher",
        role: "Security Guard",
        photo: asset("team", "cody-fisher"),
        social: [
          { network: "facebook", href: "https://facebook.com" },
          { network: "twitter", href: "https://twitter.com" },
          { network: "pinterest", href: "https://pinterest.com" },
          { network: "instagram", href: "https://instagram.com" },
        ],
      },
      {
        sample: true,
        name: "Robert Fox",
        role: "Senior Farmer Manager",
        photo: asset("team", "robert-fox"),
        social: [
          { network: "facebook", href: "https://facebook.com" },
          { network: "twitter", href: "https://twitter.com" },
          { network: "pinterest", href: "https://pinterest.com" },
          { network: "instagram", href: "https://instagram.com" },
        ],
      },
    ],
  },
} as const satisfies AboutContent;
