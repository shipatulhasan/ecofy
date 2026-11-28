import Image from "next/image";
import { Rail, RailItem } from "@/components/shared/rail";
import type { Feature } from "@/lib/config/home";

/**
 * "Free Shipping · Support 24/7 · Secure Payment · Money-Back" strip.
 * - Laptop+: one shadowed card with 4 columns, as in the PNG.
 * - Below laptop: a rail of compact chips (icon tile + two short lines), sized to
 *   their content (designs/mobile/HomeFeed.dc.html).
 */
export function FeatureStrip({ features }: { features: readonly Feature[] }) {
  return (
    <section aria-label="Why shop with us" className="reveal laptop:rounded-lg laptop:bg-card laptop:p-10 laptop:shadow-dropdown">
      <Rail size="chip" laptop="grid" className="gap-2 tablet:gap-3 laptop:grid-cols-4 laptop:gap-1">
        {features.map((f) => (
          <RailItem
            key={f.title}
            className="group/feature flex items-center gap-2.5 rounded-[0.875rem] bg-muted-strong py-2.5 pr-3.5 pl-2.5 laptop:gap-4 laptop:rounded-none laptop:bg-transparent laptop:p-0"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-[0.625rem] bg-background laptop:contents">
              <Image
                src={f.icon.url}
                alt=""
                width={40}
                height={40}
                className="size-5 shrink-0 transition-transform duration-300 laptop:size-10 motion-safe:laptop:group-hover/feature:-translate-y-1"
              />
            </span>
            <div className="whitespace-nowrap laptop:whitespace-normal">
              <h3 className="text-caption leading-snug font-semibold text-foreground laptop:text-lead laptop:leading-normal">
                <span className="laptop:hidden">{f.app.title}</span>
                <span className="hidden laptop:inline">{f.title}</span>
              </h3>
              <p className="text-[0.6875rem] leading-snug text-text-subtle laptop:mt-0.5 laptop:text-copy laptop:leading-normal laptop:text-muted-foreground">
                <span className="laptop:hidden">{f.app.description}</span>
                <span className="hidden laptop:inline">{f.description}</span>
              </p>
            </div>
          </RailItem>
        ))}
      </Rail>
    </section>
  );
}
