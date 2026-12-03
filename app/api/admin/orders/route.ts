import { isAdminRequest, unauthorized } from "@/lib/admin-auth";
import { listOrders, toPublicOrder } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isAdminRequest(request)) return unauthorized();
  const orders = await listOrders();
  return Response.json({ ok: true, orders: orders.map(toPublicOrder) });
}
