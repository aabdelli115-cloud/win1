import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getStoreBySlug } from "@/infrastructure/store/get-store-by-slug";
import { searchStorefront } from "@/features/storefront/lib/discovery";

type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(request: Request, context: RouteContext) {
  const { slug } = await context.params;
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";
  const limit = Math.min(Number(searchParams.get("limit") ?? 8), 20);

  if (!q.trim()) {
    return NextResponse.json({ results: [] });
  }

  const supabase = await createSupabaseServerClient();
  const store = await getStoreBySlug(supabase, slug);

  if (!store || store.status !== "active") {
    return NextResponse.json({ error: "store_not_found" }, { status: 404 });
  }

  const results = await searchStorefront(supabase, store.id, q, limit);

  return NextResponse.json(
    { results },
    {
      headers: {
        "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120",
      },
    },
  );
}
