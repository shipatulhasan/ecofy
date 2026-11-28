import sanitizeHtml from "sanitize-html";
import { publicUrl } from "@/lib/storage/core";

/**
 * Blog post HTML (Post.content). Sanitized on save (admin action, seed) and again
 * on read, then rendered by `PostContent` (lib/blog/content.tsx) inside
 * `.post-prose` (app/globals.css). Only what that stylesheet styles survives.
 *
 * Plain module (no "server-only") so the seed can use it; never import it from a
 * client component (it pulls in sanitize-html and the storage config).
 */

/** Images may only come from our own storage bucket or the seed crops. */
function allowedImageSrc(src: string): boolean {
  if (src.startsWith("/seed/")) return true;
  try {
    return src.startsWith(publicUrl(""));
  } catch {
    return false; // storage not configured
  }
}

const POST_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "p", "br", "h2", "h3", "h4", "ul", "ol", "li", "strong", "b", "em", "i", "a",
    "blockquote", "pre", "code", "hr", "figure", "figcaption", "img", "div",
    "table", "thead", "tbody", "tr", "th", "td",
  ],
  allowedAttributes: {
    a: ["href", "title", "rel", "target"],
    img: ["src", "alt", "width", "height"],
    div: ["class"],
    th: ["colspan", "rowspan", "scope"],
    td: ["colspan", "rowspan"],
  },
  // Only the 2-up image grid is a styled div.
  allowedClasses: { div: ["post-gallery"] },
  allowedSchemes: ["http", "https", "mailto"],
  allowedSchemesByTag: { img: ["https"] },
  allowProtocolRelative: false,
  transformTags: {
    a: (tagName, attribs) => {
      const href = attribs.href ?? "#";
      const external = /^https?:\/\//i.test(href);
      const out: sanitizeHtml.Attributes = external ? { href, rel: "noopener nofollow", target: "_blank" } : { href };
      return { tagName, attribs: out };
    },
    // h1 is the page title; demote any in the body.
    h1: "h2",
  },
  // next/image needs real dimensions (no layout shift): drop images without them.
  exclusiveFilter: (frame) =>
    frame.tag === "img" &&
    (!allowedImageSrc(frame.attribs.src ?? "") || !/^\d+$/.test(frame.attribs.width ?? "") || !/^\d+$/.test(frame.attribs.height ?? "")),
};

export function sanitizePostHtml(input: string): string {
  return sanitizeHtml(input, POST_OPTIONS);
}

/** Text-only version (excerpt fallback, meta description, RSS, reading time). */
export function postHtmlToText(input: string): string {
  return sanitizeHtml(input, { allowedTags: [], allowedAttributes: {} })
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

const WORDS_PER_MINUTE = 200;

/** "N min read": words / 200 rounded up, at least 1. Computed on save (Post.readingMinutes). */
export function readingMinutes(html: string): number {
  const words = postHtmlToText(html).split(" ").filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

/** Storage keys of inline images, so Post.contentMedia can be kept in sync on save. */
export function inlineImageSrcs(html: string): string[] {
  return [...html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)].map((m) => m[1]!);
}
