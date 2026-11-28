import Image from "next/image";
import Link from "next/link";
import { laptopSizes } from "@/lib/image-sizes";

/**
 * Popular Categories tile.
 * - Laptop+: Figma "Category" 200×213: bordered card, image + name, green border on hover.
 * - Below laptop: the app tile (designs/mobile/HomeFeed.dc.html): a 72 design-px
 *   rounded muted square with the photo, the name under it. Press feedback, and it
 *   slides into the Shop.
 */
export function CategoryTile({
  category,
}: {
  category: { name: string; slug: string; imageUrl: string | null };
}) {
  return (
    <Link
      href={`/shop?category=${category.slug}`}
      transitionTypes={["nav-forward"]}
      className="group/tile press flex h-full flex-col items-center gap-1.5 text-center laptop:gap-3 laptop:rounded-md laptop:border laptop:border-border laptop:bg-card laptop:px-2 laptop:pt-3 laptop:pb-5.25 laptop:hover:border-brand-dark laptop:hover:shadow-card-hover"
    >
      <span className="grid size-18 place-items-center rounded-[1.25rem] bg-muted-strong tablet:size-20 laptop:contents">
        <span className="relative block h-13 w-15 transition-[scale] duration-500 ease-out tablet:h-14 tablet:w-16 laptop:aspect-[176/134] laptop:h-auto laptop:w-full motion-safe:laptop:group-hover/tile:scale-110">
          {category.imageUrl && (
            <Image
              src={category.imageUrl}
              alt=""
              fill
              sizes={`${laptopSizes(176)}, (width >= 48rem) 64px, 60px`}
              className="object-contain mix-blend-multiply laptop:mix-blend-normal"
            />
          )}
        </span>
      </span>
      <span className="text-[0.6875rem] leading-tight font-medium text-foreground transition-colors group-hover/tile:text-brand-dark tablet:text-caption tablet:leading-tight laptop:text-[1.125rem] laptop:leading-normal">
        {category.name}
      </span>
    </Link>
  );
}
