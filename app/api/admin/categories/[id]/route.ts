import { isAdminRequest, unauthorized } from "@/lib/admin-auth";
import { deleteCategory, updateCategory } from "@/lib/catalog";
import { boolean, number, text } from "@/lib/admin-validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Context) {
  if (!isAdminRequest(request)) return unauthorized();
  const { id } = await params;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, error: "Send a valid JSON body." }, { status: 400 });
  }

  const patch: {
    label?: string;
    icon?: string;
    description?: string;
    sortOrder?: number;
    active?: boolean;
  } = {};
  if ("label" in body) {
    const label = text(body.label, 50);
    if (!label) return Response.json({ ok: false, error: "Category name is required." }, { status: 400 });
    patch.label = label;
  }
  if ("icon" in body) patch.icon = text(body.icon, 8) || "✦";
  if ("description" in body) patch.description = text(body.description, 160);
  if ("sortOrder" in body) patch.sortOrder = number(body.sortOrder, 0, 0, 999);
  if ("active" in body) patch.active = boolean(body.active, true);

  const category = await updateCategory(id, patch);
  if (!category) return Response.json({ ok: false, error: "Category not found." }, { status: 404 });
  return Response.json({ ok: true, category });
}

export async function DELETE(request: Request, { params }: Context) {
  if (!isAdminRequest(request)) return unauthorized();
  const { id } = await params;
  const result = await deleteCategory(id);
  if (!result.ok) {
    return Response.json({ ok: false, error: result.error ?? "Could not delete category." }, { status: 400 });
  }
  return Response.json({ ok: true });
}
