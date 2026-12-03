import { isAdminRequest, unauthorized } from "@/lib/admin-auth";
import { getTaxSettings, updateTaxSettings } from "@/lib/catalog";
import { boolean, number, text } from "@/lib/admin-validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isAdminRequest(request)) return unauthorized();
  return Response.json({ ok: true, tax: await getTaxSettings() });
}

export async function PATCH(request: Request) {
  if (!isAdminRequest(request)) return unauthorized();

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, error: "Send a valid JSON body." }, { status: 400 });
  }

  const patch: Parameters<typeof updateTaxSettings>[0] = {};
  if ("name" in body) patch.name = text(body.name, 60) || "Sales Tax";
  if ("ratePercent" in body) patch.ratePercent = number(body.ratePercent, 0, 0, 100);
  if ("enabled" in body) patch.enabled = boolean(body.enabled, false);
  if ("appliesToDelivery" in body) patch.appliesToDelivery = boolean(body.appliesToDelivery, false);

  return Response.json({ ok: true, tax: await updateTaxSettings(patch) });
}
