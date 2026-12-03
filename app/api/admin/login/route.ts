import {
  checkAdminPassword,
  createAdminToken,
  setAdminCookie,
} from "@/lib/admin-auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let password = "";
  try {
    const body = (await request.json()) as { password?: unknown };
    if (typeof body.password === "string") password = body.password;
  } catch {
    return Response.json({ ok: false, error: "Enter the admin password." }, { status: 400 });
  }

  if (!checkAdminPassword(password)) {
    return Response.json({ ok: false, error: "That password is not correct." }, { status: 401 });
  }

  const response = Response.json({ ok: true });
  setAdminCookie(response, createAdminToken(), request);
  return response;
}
