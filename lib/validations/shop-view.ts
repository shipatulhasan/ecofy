import { z } from "zod";
import { SHOP_VIEWS } from "@/lib/shop-params";

// Mobile Shop grid / list toggle (components/shop/listing/view-toggle.tsx).
export const shopViewSchema = z.object({ view: z.enum(SHOP_VIEWS) });

export type ShopViewInput = z.infer<typeof shopViewSchema>;
