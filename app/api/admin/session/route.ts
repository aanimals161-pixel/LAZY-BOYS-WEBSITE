import { isAdminRequest, unauthorized } from "@/lib/admin-auth";

export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!isAdminRequest(request)) return unauthorized();
  return Response.json({ ok: true });
}
