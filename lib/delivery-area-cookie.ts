import "server-only";
import { cookies } from "next/headers";
import { isDistrict } from "@/lib/config/districts";

/**
 * The visitor's chosen delivery area ("Dhanmondi, Dhaka") for the mobile header's
 * "Deliver to" line, when there's no saved address to read it from. A display
 * preference only: checkout still asks for the full address.
 */
const COOKIE = "ecomfy_deliver_to";
const MAX_AGE = 60 * 60 * 24 * 365;

export type DeliveryArea = { area: string; district: string };

export async function readDeliveryArea(): Promise<DeliveryArea | null> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  try {
    const v: unknown = JSON.parse(raw);
    if (v && typeof v === "object" && "area" in v && "district" in v && typeof v.area === "string" && isDistrict(v.district)) {
      return { area: v.area.slice(0, 60), district: v.district };
    }
  } catch {}
  return null;
}

/** Only callable from a Server Action or Route Handler. */
export async function writeDeliveryArea(value: DeliveryArea) {
  (await cookies()).set(COOKIE, JSON.stringify(value), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}
