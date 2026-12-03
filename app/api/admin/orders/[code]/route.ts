import { isAdminRequest, unauthorized } from "@/lib/admin-auth";
import { setOrderStatus, toPublicOrder } from "@/lib/db";
import { text } from "@/lib/admin-validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ code: string }> };

const allowedStatuses = [
  "Order received",
  "In the kitchen",
  "Out for delivery",
  "Ready for pickup",
  "Completed",
];

export async function PATCH(request: Request, { params }: Context) {
  if (!isAdminRequest(request)) return unauthorized();
  const { code } = await params;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, error: "Send a valid JSON body." }, { status: 400 });
  }

  const status = text(body.status, 40);
  if (!allowedStatuses.includes(status)) {
    return Response.json({ ok: false, error: "Choose a valid status." }, { status: 400 });
  }

  const order = await setOrderStatus(code, status);
  if (!order) return Response.json({ ok: false, error: "Order not found." }, { status: 404 });
  return Response.json({ ok: true, order: toPublicOrder(order) });
}
