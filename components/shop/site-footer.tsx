import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/shared/container";
import { Logo } from "@/components/shared/logo";
import { SocialIcon } from "@/components/shared/social-icons";
import { phoneLabel } from "@/lib/checkout/settings";
import { siteConfig } from "@/lib/config/site";
import { getStoreSettings } from "@/lib/queries/settings";
import { cn } from "@/lib/utils";

/**
 * Footer.
 * - Laptop+: the dark Figma "Footer": brand block + 4 link groups (5 columns),
 *   then copyright and payment badges.
 * - Below laptop: the app's light compact footer (designs/mobile/HomeFeed.dc.html):
 *   logo + Facebook / Instagram, phone · email, one wrapped row of links, the
 *   payment methods the store actually accepts (admin Settings switches) and
 *   the copyright.
 */
export async function SiteFooter() {
  const { description, footerGroups, copyright, paymentBadges } = siteConfig;
  const settings = await getStoreSettings();
  const { store } = settings;
  return (
    <footer data-slot="site-footer">
      <AppFooter settings={settings} />
      <div className="hidden bg-footer text-footer-muted laptop:block">
      <Container className="grid grid-cols-2 gap-x-6 gap-y-10 py-12 tablet:grid-cols-4 laptop:grid-cols-[448fr_224fr_225fr_223fr_200fr] laptop:gap-x-0 laptop:py-15">
        <div className="col-span-2 flex flex-col gap-4 tablet:col-span-4 laptop:col-span-1 laptop:pr-28">
          <Logo tone="light" name={store.name} logoUrl={store.logoUrl} className="self-start" />
          <p className="max-w-84 text-copy">{description}</p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-copy">
            <a
              href={`tel:${store.contactPhone}`}
              className="border-b-2 border-primary pb-1.5 font-medium text-footer-foreground hover:text-primary"
            >
              {phoneLabel(store.contactPhone)}
            </a>
            <span>or</span>
            <a
              href={`mailto:${store.contactEmail}`}
              className="border-b-2 border-primary pb-1.5 font-medium text-footer-foreground hover:text-primary"
            >
              {store.contactEmail}
            </a>
          </p>
        </div>
        {footerGroups.map((group) => (
          <nav key={group.title} aria-label={group.title} className="flex flex-col gap-4">
            <h2 className="text-lead font-medium text-footer-foreground">{group.title}</h2>
            <ul className="flex flex-col gap-1 laptop:gap-3">
              {group.links.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="tap-target flex items-center text-copy transition-colors hover:text-footer-foreground"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>
      <Container>
        <div className="flex flex-col items-center gap-4 border-t border-footer-foreground/10 py-6 tablet:flex-row tablet:justify-between">
          <p className="text-copy">{copyright}</p>
          <ul className="flex flex-wrap items-center justify-center gap-2" aria-label="Accepted payment methods">
            {paymentBadges.map((b) => (
              <li key={b.label}>
                <Image
                  src={b.image.url}
                  alt={b.label}
                  width={b.image.width / 2}
                  height={b.image.height / 2}
                  className="h-8 w-auto"
                />
              </li>
            ))}
          </ul>
        </div>
      </Container>
      </div>
    </footer>
  );
}

type Settings = Awaited<ReturnType<typeof getStoreSettings>>;

/** Text chips, one per enabled payment method (the design's bKash / Visa · Mastercard / COD). */
const paymentChips = (s: Settings) =>
  [
    s.bkashEnabled && { label: "bKash", className: "text-pay-bkash" },
    s.sslcommerzEnabled && { label: "Visa · Mastercard", className: "text-info-strong" },
    s.codEnabled && { label: "Cash on Delivery", className: "text-text-body" },
  ].filter((c): c is { label: string; className: string } => !!c);

function AppFooter({ settings }: { settings: Settings }) {
  const { store } = settings;
  const social = siteConfig.social
    .filter((s) => s.network === "facebook" || s.network === "instagram")
    .map((s) => ({ ...s, href: store.socialLinks[s.network] ?? s.href }));
  const chips = paymentChips(settings);
  return (
    <Container className="flex flex-col gap-3 pt-1 pb-6 laptop:hidden">
      <div className="flex items-center justify-between">
        <Logo name={store.name} logoUrl={store.logoUrl} className="[&_svg]:h-5.5 [&>span]:text-lead [&>span]:font-semibold [&>span]:text-foreground" />
        <ul className="flex gap-1">
          {social.map((s) => (
            <li key={s.network}>
              <a
                href={s.href}
                target="_blank"
                rel="noreferrer"
                aria-label={s.label}
                className="press grid size-11 place-items-center rounded-full bg-muted-strong text-foreground"
              >
                <SocialIcon network={s.network} className="size-4" />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <p className="text-caption text-text-subtle">
        <a href={`tel:${store.contactPhone}`} className="py-2">
          {phoneLabel(store.contactPhone)}
        </a>
        {" · "}
        <a href={`mailto:${store.contactEmail}`} className="py-2">
          {store.contactEmail}
        </a>
      </p>
      <nav aria-label="Footer">
        <ul className="flex flex-wrap gap-x-4 text-caption">
          {siteConfig.appFooterLinks.map((l) => (
            <li key={l.label}>
              <Link href={l.href} className="tap-target flex items-center text-text-body underline-offset-2 hover:underline">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {chips.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Accepted payment methods">
          {chips.map((c) => (
            <li key={c.label} className={cn("rounded-lg border border-border px-2.5 py-1 text-[0.6875rem] font-semibold", c.className)}>
              {c.label}
            </li>
          ))}
        </ul>
      )}
      <p className="text-[0.6875rem] text-text-subtle">{siteConfig.copyright}</p>
    </Container>
  );
}
