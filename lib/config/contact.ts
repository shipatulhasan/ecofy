/**
 * Contact page copy (designs/screens/web/Contact.png). Store values (address,
 * emails, phones) come from store settings, never from here.
 */
export const contactCopy = {
  crumb: "Contact",
  metaTitle: "Contact Us",
  metaDescription: "Questions about an order or our groceries? Send us a message, call or visit the store.",
  title: "Just Say Hello!",
  description:
    "Do you fancy saying hi to me or you want to get started with your project and you need my help? Feel free to contact me.",
  fields: {
    name: { label: "Your name", placeholder: "Your name" },
    email: { label: "Email address", placeholder: "Email address" },
    subject: { label: "Subject", placeholder: "Subject" },
    // PNG placeholder reads "Subjects" (template typo): deliberately "Message".
    message: { label: "Message", placeholder: "Message" },
  },
  cta: "Send Message",
  pending: "Sending…",
  success: "Thanks! Your message is on its way. We'll reply by email.",
  info: { address: "Store address", email: "Email", phone: "Phone" },
  map: { title: "Store location map", open: "Open in Maps" },
};

/** Google Maps search link for an address (opens the Maps app on phones). */
export function mapsSearchUrl(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

/** Keyless Google Maps embed for an address (used in a lazy iframe). */
export function mapsEmbedUrl(address: string): string {
  return `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;
}
