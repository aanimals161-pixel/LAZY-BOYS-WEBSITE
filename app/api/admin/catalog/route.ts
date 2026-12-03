import { isAdminRequest, unauthorized } from "@/lib/admin-auth";
import { getTaxSettings, listCategories, listProducts } from "@/lib/catalog";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isAdminRequest(request)) return unauthorized();
  return Response.json({
    ok: true,
    categories: listCategories(),
    products: listProducts(),
    tax: getTaxSettings(),
  });
}
