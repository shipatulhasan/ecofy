import { connection } from "next/server";
import { getShopProducts } from "@/lib/queries/products";
import { parseShopParams, searchParamsRecord } from "@/lib/validations/shop";

/**
 * One page of Shop results as JSON: the mobile listing's "Load more" appends it on
 * the client (components/shop/listing/app-results.tsx). Read-only; the page is cached
 * ("use cache", tag `products`). Same query string as /shop, `page` included.
 */
export async function GET(request: Request) {
  await connection();
  const { filters, pageInvalid } = parseShopParams(searchParamsRecord(new URL(request.url).searchParams));
  if (pageInvalid) return Response.json({ error: "Invalid page" }, { status: 400 });
  const page = await getShopProducts(filters);
  return Response.json(page, { headers: { "Cache-Control": "private, max-age=30" } });
}
