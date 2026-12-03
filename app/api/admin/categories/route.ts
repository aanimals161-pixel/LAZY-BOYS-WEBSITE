import { unauthorized, isAdminRequest } from "@/lib/admin-auth";
import { createCategory, listCategories } from "@/lib/catalog";
import { boolean, number, text } from "@/lib/admin-validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isAdminRequest(request)) return unauthorized();
  return Response.json({ ok: true, categories: await listCategories() });
}

export async function POST(request: Request) {
  if (!isAdminRequest(request)) return unauthorized();

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, error: "Send a valid JSON body." }, { status: 400 });
  }

  const label = text(body.label, 50);
  if (!label) return Response.json({ ok: false, error: "Category name is required." }, { status: 400 });

  const category = await createCategory({
    id: text(body.id, 60) || undefined,
    label,
    icon: text(body.icon, 8) || "✦",
    description: text(body.description, 160),
    sortOrder: number(body.sortOrder, (await listCategories()).length, 0, 999),
    active: boolean(body.active, true),
  });

  return Response.json({ ok: true, category }, { status: 201 });
}
