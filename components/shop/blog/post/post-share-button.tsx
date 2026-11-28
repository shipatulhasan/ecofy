"use client";

import { Share2Icon } from "lucide-react";
import { toast } from "sonner";
import { productCopy } from "@/lib/config/product";

/**
 * Header share button (post app header, below laptop): the OS share sheet where
 * the Web Share API exists (feature detection, not width), else copy the link.
 */
export function PostShareButton({ url, title }: { url: string; title: string }) {
  async function share() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
      } catch {
        // dismissed
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success(productCopy.linkCopied);
    } catch {
      toast.error("Couldn't copy the link.");
    }
  }
  return (
    <button type="button" onClick={share} aria-label="Share this post" className="press grid size-11 shrink-0 place-items-center rounded-full bg-muted-strong text-foreground">
      <Share2Icon aria-hidden className="size-5 stroke-2" />
    </button>
  );
}
