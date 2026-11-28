import { connection } from "next/server";
import { countShopProducts } from "@/lib/queries/products";
import { parseShopParams, searchParamsRecord } from "@/lib/validations/shop";

/**
 * Live result count for the mobile filter sheet's "Show N results" (draft filters,
 * not in the page URL yet). Read-only; the count itself is cached ("use cache",
 * tag `products`). Same query string as /shop.
 */
export async function GET(request: Request) {
  await connection();
  const { filters } = parseShopParams(searchParamsRecord(new URL(request.url).searchParams));
  const total = await countShopProducts({ ...filters, page: 1 });
  return Response.json({ total }, { headers: { "Cache-Control": "private, max-age=30" } });
}

