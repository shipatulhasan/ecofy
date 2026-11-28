import { Mail, MapPin, PhoneCall, type LucideIcon } from "lucide-react";
import type { StoreProfile } from "@/lib/checkout/settings";
import { phoneLabel } from "@/lib/checkout/settings";
import { contactCopy, mapsSearchUrl } from "@/lib/config/contact";

type Line = { label: string; href: string; external?: boolean };

/**
 * Contact.png "Contact Info" (312×507): address, emails, phones from store
 * settings. Laptop+: three 169-high blocks in a column (icon 51, 2-line text),
 * dividers inset 20. Tablet: the three blocks in a row above the form.
 * Mobile: app-style rows (icon left, text right) in one card.
 */
export function ContactInfoCard({ store }: { store: StoreProfile }) {
  const blocks: { key: string; label: string; icon: LucideIcon; lines: Line[] }[] = [
    {
      key: "address",
      label: contactCopy.info.address,
      icon: MapPin,
      lines: [{ label: store.address, href: mapsSearchUrl(store.address), external: true }],
    },
    {
      key: "email",
      label: contactCopy.info.email,
      icon: Mail,
      lines: [store.supportEmail, store.contactEmail]
        .filter((e): e is string => !!e)
        .map((e) => ({ label: e, href: `mailto:${e}` })),
    },
    {
      key: "phone",
      label: contactCopy.info.phone,
      icon: PhoneCall,
      lines: [store.contactPhone, store.secondaryPhone]
        .filter((p): p is string => !!p)
        .map((p) => ({ label: phoneLabel(p), href: `tel:${p}` })),
    },
  ];

  return (
    <address className="rounded-2xl border border-border bg-card px-4 not-italic tablet:px-2 laptop:rounded-lg laptop:border-0 laptop:px-5 laptop:shadow-dropdown">
      <ul className="divide-y divide-border tablet:grid tablet:grid-cols-3 tablet:divide-x tablet:divide-y-0 laptop:flex laptop:h-full laptop:flex-col laptop:divide-x-0 laptop:divide-y">
        {blocks.map(({ key, label, icon: Icon, lines }) => (
          <li
            key={key}
            className="flex items-center gap-4 py-4 tablet:flex-col tablet:gap-3 tablet:px-3 tablet:py-5 tablet:text-center laptop:min-h-42.25 laptop:flex-1 laptop:justify-start laptop:gap-4 laptop:px-0 laptop:pt-6 laptop:pb-6"
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary-soft text-primary tablet:size-12 laptop:size-12.75 laptop:rounded-none laptop:bg-transparent">
              <Icon aria-hidden strokeWidth={1.5} className="size-5.5 tablet:size-6 laptop:size-12.75" />
            </span>
            <div className="min-w-0">
              <span className="sr-only">{label}: </span>
              {lines.map((line) => (
                <a
                  key={line.href}
                  href={line.href}
                  {...(line.external && { target: "_blank", rel: "noopener noreferrer" })}
                  className="tap-target flex items-center text-lead break-words text-foreground transition-colors hover:text-primary tablet:justify-center laptop:block laptop:leading-[1.6875]"
                >
                  {line.label}
                </a>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </address>
  );
}
