import Image from "next/image";
import { FacebookGlyph, SocialIcon } from "@/components/shared/social-icons";
import type { TeamMember } from "@/lib/config/about";
import { laptopSizes } from "@/lib/image-sizes";

const networkName = { facebook: "Facebook", twitter: "Twitter", pinterest: "Pinterest", instagram: "Instagram" } as const;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

/**
 * Figma "Team Card" (312×368): 312×280 photo, name 18 / role 14, 20 padding.
 *
 * - Laptop+: hovering or focusing the card darkens the photo and shows the social
 *   links centered on it (the PNG's first card), each turning into a green disc on
 *   hover / focus.
 * - Below laptop (no hover): the links are always visible as a row under the role.
 *   The links are rendered once and only repositioned per layer.
 * Members without a photo get a neutral initials placeholder.
 */
export function TeamCard({ member }: { member: TeamMember }) {
  return (
    <article className="group/team relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-shadow laptop:rounded-lg laptop:hover:shadow-dropdown laptop:focus-within:shadow-dropdown">
      <div className="relative aspect-[312/280] bg-muted-strong">
        {member.photo ? (
          <Image
            src={member.photo.url}
            alt={member.name}
            fill
            sizes={`${laptopSizes(312)}, (width >= 48rem) 18rem, 15.75rem`}
            className="object-cover"
          />
        ) : (
          <span role="img" aria-label={member.name} className="grid size-full place-items-center text-display text-muted-foreground">
            {initials(member.name)}
          </span>
        )}
        <span
          aria-hidden
          className="absolute inset-0 hidden bg-overlay/60 opacity-0 transition-opacity duration-300 laptop:block laptop:group-hover/team:opacity-100 laptop:group-focus-within/team:opacity-100"
        />
      </div>
      <div className="px-3.5 pt-3 pb-2 laptop:px-5 laptop:py-5">
        <h3 className="text-copy font-semibold text-foreground laptop:text-[1.125rem] laptop:leading-[1.5] laptop:font-medium">{member.name}</h3>
        <p className="text-caption text-muted-foreground laptop:text-copy">{member.role}</p>
      </div>
      <ul
        aria-label={`${member.name} on social media`}
        className="mt-auto flex gap-1 px-1.5 pb-1.5 laptop:absolute laptop:inset-x-0 laptop:top-0 laptop:mt-0 laptop:aspect-[312/280] laptop:items-center laptop:justify-center laptop:gap-2 laptop:p-0 laptop:opacity-0 laptop:transition-opacity laptop:duration-300 laptop:group-hover/team:opacity-100 laptop:group-focus-within/team:opacity-100"
      >
        {member.social.map((s) => (
          <li key={s.network}>
            <a
              href={s.href}
              target="_blank"
              rel="noreferrer"
              aria-label={`${member.name} on ${networkName[s.network]}`}
              className="tap-target press grid size-11 place-items-center rounded-full text-muted-foreground transition-colors hover:text-primary laptop:size-10 laptop:text-primary-foreground laptop:hover:bg-primary laptop:hover:text-primary-foreground laptop:focus-visible:bg-primary"
            >
              {s.network === "facebook" ? (
                <FacebookGlyph className="size-4.5" />
              ) : (
                <SocialIcon network={s.network} className="size-4 laptop:size-4.5" />
              )}
            </a>
          </li>
        ))}
      </ul>
    </article>
  );
}
