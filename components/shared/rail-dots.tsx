"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Page dots under a <Rail> (the mobile Home hero, designs/mobile/HomeFeed.dc.html):
 * the active dot stretches into a pill. Place it right after the rail; it watches
 * the rail's items with an IntersectionObserver (the rail itself stays pure CSS
 * scroll-snap). Decorative: the slides are reachable by swiping or Tab, so the
 * dots are `aria-hidden`. Give it its own `laptop:hidden` when the rail becomes a grid.
 */
export function RailDots({ count, className }: { count: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const rail = ref.current?.previousElementSibling;
    if (!rail) return;
    const items = Array.from(rail.children);
    const ratios = new Map<Element, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) ratios.set(e.target, e.intersectionRatio);
        let best = 0;
        items.forEach((el, i) => {
          if ((ratios.get(el) ?? 0) > (ratios.get(items[best]!) ?? 0)) best = i;
        });
        setActive(best);
      },
      { root: rail, threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} aria-hidden className={cn("flex justify-center gap-1.5", className)}>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className={cn(
            "h-1.5 rounded-full transition-[width,background-color] duration-300",
            i === active ? "w-4.5 bg-primary" : "w-1.5 bg-muted-foreground/35",
          )}
        />
      ))}
    </div>
  );
}
