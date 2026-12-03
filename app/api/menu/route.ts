import { getPublicCatalog } from "@/lib/catalog";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(getPublicCatalog(), {
    headers: { "Cache-Control": "no-store" },
  });
}
