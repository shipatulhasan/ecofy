import "server-only";
import parse, { domToReact, Element, type DOMNode, type HTMLReactParserOptions } from "html-react-parser";
import Image from "next/image";
import Link from "next/link";
import { laptopSizes } from "@/lib/image-sizes";

/**
 * Renders sanitized post HTML (lib/blog/html.ts) as React, on the server only (no
 * client JS): <img> → next/image with the stored width/height (no layout shift,
 * lazy), internal links → next/link, <table> → its own horizontal scroll box.
 */

// Single image: the 872 design-px column. Inside the 2-up gallery: half of it.
const FULL = `${laptopSizes(872)}, 100vw`;
const HALF = `${laptopSizes(424)}, (width >= 48rem) 50vw, 100vw`;

export function PostContent({ html, className }: { html: string; className?: string }) {
  const options: HTMLReactParserOptions = {
    replace(node) {
      if (!(node instanceof Element)) return;
      const { name, attribs, children } = node;

      if (name === "img") {
        const width = Number(attribs.width);
        const height = Number(attribs.height);
        if (!attribs.src || !width || !height) return <></>;
        const inGallery = node.parent instanceof Element && node.parent.attribs.class === "post-gallery";
        return <Image src={attribs.src} alt={attribs.alt ?? ""} width={width} height={height} sizes={inGallery ? HALF : FULL} loading="lazy" />;
      }

      if (name === "table") {
        return (
          <div data-slot="post-table" tabIndex={0} role="region" aria-label="Table">
            <table>{domToReact(children as DOMNode[], options)}</table>
          </div>
        );
      }

      if (name === "pre") {
        // Keyboard users can scroll long code lines.
        return <pre tabIndex={0}>{domToReact(children as DOMNode[], options)}</pre>;
      }

      if (name === "a" && attribs.href?.startsWith("/")) {
        return <Link href={attribs.href}>{domToReact(children as DOMNode[], options)}</Link>;
      }
    },
  };
  return <div className={className ?? "post-prose"}>{parse(html, options)}</div>;
}
