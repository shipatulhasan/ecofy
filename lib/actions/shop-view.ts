"use server";

import { writeShopView } from "@/lib/shop-view-cookie";
import { shopViewSchema, type ShopViewInput } from "@/lib/validations/shop-view";
import type { ActionResult } from "./result";
import { runAction } from "./safe-action";

/**
 * Remember the mobile Shop listing view (grid / list). Public by design: it only
 * stores the visitor's own display preference in an httpOnly cookie (no DB write),
 * so there's no session to check. No refresh(): the toggle already switched the
 * view on the client.
 */
export async function setShopView(input: ShopViewInput): Promise<ActionResult<{ view: ShopViewInput["view"] }>> {
  return runAction(shopViewSchema, input, async ({ view }) => {
    await writeShopView(view);
    return { view };
  });
}
