import { Container } from "@/components/shared/container";
import { SocialIcon } from "@/components/shared/social-icons";
import { siteConfig } from "@/lib/config/site";
import { getStoreSettings } from "@/lib/queries/settings";
import { NewsletterForm } from "./newsletter-form";

/**
 * Newsletter band above the footer on every shop page.
 * - Laptop+: the PNG's muted band, one row (designs/DESIGN.md).
 * - Below laptop: the app's dark rounded card (designs/mobile/HomeFeed.dc.html);
 *   the inner card wrapper is `laptop:contents`, so the laptop row is unchanged.
 *   Social links move to the compact footer there.
 */
export async function NewsletterBand() {
  const { newsletter } = siteConfig;
  // Admin Settings → Store social links; none set = the design's defaults.
  const { store } = await getStoreSettings();
  const custom = siteConfig.social.flatMap((s) => (store.socialLinks[s.network] ? [{ ...s, href: store.socialLinks[s.network]! }] : []));
  const social = custom.length ? custom : siteConfig.social;
  return (
    <section data-slot="newsletter-band" aria-labelledby="newsletter-title" className="pb-6 laptop:bg-muted laptop:pb-0">
      <Container className="laptop:flex laptop:flex-row laptop:items-center laptop:gap-10 laptop:pt-10 laptop:pb-11.25">
        <div className="flex flex-col gap-2.5 rounded-[1.25rem] bg-brand-deep p-4.5 text-primary-foreground tablet:p-6 laptop:contents laptop:text-foreground">
          <div className="laptop:max-w-105 laptop:flex-1">
            <h2 id="newsletter-title" className="text-h3">
              <span className="laptop:hidden">{newsletter.app.title}</span>
              <span className="hidden laptop:inline">{newsletter.title}</span>
            </h2>
            <p className="mt-1 text-caption text-primary-soft/85 laptop:text-copy laptop:text-muted-foreground">
              <span className="laptop:hidden">{newsletter.app.description}</span>
              <span className="hidden laptop:inline">{newsletter.description}</span>
            </p>
          </div>
          <NewsletterForm
            placeholder={newsletter.placeholder}
            cta={newsletter.cta}
            className="laptop:-mb-5 laptop:ml-auto laptop:max-w-134"
          />
        </div>
        <ul className="hidden items-center gap-2 laptop:flex">
          {social.map((s) => (
            <li key={s.network}>
              <a
                href={s.href}
                target="_blank"
                rel="noreferrer"
                aria-label={s.label}
                // Every network rests grey; the PNG's green circle is the hover / focus state.
                className="grid size-10 place-items-center rounded-full text-text-body transition-colors tap-target hover:bg-primary hover:text-primary-foreground focus-visible:bg-primary focus-visible:text-primary-foreground"
              >
                <SocialIcon network={s.network} className="size-4.5" />
              </a>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
