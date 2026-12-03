import { clearAdminCookie } from "@/lib/admin-auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const response = Response.json({ ok: true });
  clearAdminCookie(response, request);
  return response;
}
