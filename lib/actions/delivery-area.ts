"use server";

import { refresh } from "next/cache";
import { writeDeliveryArea } from "@/lib/delivery-area-cookie";
import { deliveryAreaSchema, type DeliveryAreaInput } from "@/lib/validations/delivery-area";
import type { ActionResult } from "./result";
import { runAction } from "./safe-action";

/**
 * Mobile header "Deliver to" picker. Public by design: it only stores the
 * visitor's own display preference in an httpOnly cookie (no DB write), so
 * there's no session to check. `refresh()` re-runs <ShopStateLoader>, which
 * sends the new `deliverTo` to the header.
 */
export async function setDeliveryArea(input: DeliveryAreaInput): Promise<ActionResult<{ label: string }>> {
  return runAction(deliveryAreaSchema, input, async ({ area, district }) => {
    await writeDeliveryArea({ area, district });
    refresh();
    return { label: `${area}, ${district}` };
  });
}
