import { isAdminRequest, unauthorized } from "@/lib/admin-auth";
import { getInsights } from "@/lib/insights";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isAdminRequest(request)) return unauthorized();
  return Response.json({ ok: true, insights: await getInsights() });
}
