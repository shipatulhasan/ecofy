import { z } from "zod";
import { DISTRICTS } from "@/lib/config/districts";

// Mobile header "Deliver to" picker (components/shop/delivery-area.tsx).
export const deliveryAreaSchema = z.object({
  area: z.string().trim().min(2, "Enter your area").max(60, "Keep it under 60 characters"),
  district: z.enum(DISTRICTS, { error: "Choose a district" }),
});

export type DeliveryAreaInput = z.infer<typeof deliveryAreaSchema>;
