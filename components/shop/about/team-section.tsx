import { Container } from "@/components/shared/container";
import { Rail, RailItem } from "@/components/shared/rail";
import type { AboutContent } from "@/lib/config/about";
import { TeamCard } from "./team-card";

/**
 * "Our Awesome Team" (Figma 460:40913): gray-to-white band, centered heading +
 * 640-wide paragraph, then the Team Cards.
 * - Laptop+: a 4-column grid, 24 apart (the PNG's prev/next arrows are not built:
 *   there is nothing to scroll with 4 members).
 * - Below laptop: a snap rail of 15.75 / 18rem cards, the next one peeking.
 */
export function TeamSection({ team }: { team: AboutContent["team"] }) {
  return (
    <section aria-labelledby="about-team" className="bg-linear-to-b from-muted-strong to-background py-6 laptop:pt-20 laptop:pb-20">
      <Container className="flex flex-col gap-4 laptop:gap-12.5">
        <div className="laptop:mx-auto laptop:max-w-160 laptop:text-center">
          <h2 id="about-team" className="text-h2 text-foreground laptop:text-display">
            {team.title}
          </h2>
          <p className="mt-2 text-copy text-text-subtle tablet:text-lead laptop:mt-3">{team.body}</p>
        </div>
        <Rail size="card" laptop="grid" className="laptop:grid-cols-4 laptop:gap-6">
          {team.members.map((m) => (
            <RailItem key={m.name}>
              <TeamCard member={m} />
            </RailItem>
          ))}
        </Rail>
      </Container>
    </section>
  );
}
