import { MapPin } from "lucide-react";
import { contactCopy, mapsEmbedUrl, mapsSearchUrl } from "@/lib/config/contact";

/**
 * Contact.png "Map Image" (1920×400, full bleed): a keyless Google Maps embed of
 * the store address. `loading="lazy"` and below the fold, so no map code loads
 * with the page. 240 / 320 / 400 high (DESIGN.md). Below laptop an "Open in Maps"
 * chip hands off to the Maps app (a scrollable iframe is awkward on touch).
 */
export function StoreMap({ address }: { address: string }) {
  return (
    <section aria-label={contactCopy.map.title} className="relative bg-muted">
      <iframe
        src={mapsEmbedUrl(address)}
        title={`${contactCopy.map.title}: ${address}`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="block h-60 w-full border-0 tablet:h-80 laptop:h-100"
      />
      <a
        href={mapsSearchUrl(address)}
        target="_blank"
        rel="noopener noreferrer"
        className="press tap-target absolute right-4 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-background px-4 text-copy font-medium text-foreground shadow-dropdown laptop:hidden"
      >
        <MapPin aria-hidden className="size-4 text-primary-strong" />
        {contactCopy.map.open}
      </a>
    </section>
  );
}
