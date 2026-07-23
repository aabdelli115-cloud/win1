import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getStoreBySlug } from "@/infrastructure/store/get-store-by-slug";
import { generateRobotsTxt } from "@/features/seo/lib/sitemap/generate-sitemap";
import { mapGlobalSeoForm } from "@/features/seo/lib/queries";
import type { RobotsRule } from "@/features/seo/lib/types";

type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { slug } = await context.params;
  const supabase = await createSupabaseServerClient();
  const store = await getStoreBySlug(supabase, slug);

  if (!store) {
    return new NextResponse("Store not found", { status: 404 });
  }

  const [settingsResult, seoResult] = await Promise.all([
    supabase.from("store_settings").select("*").eq("store_id", store.id).maybeSingle(),
    supabase.from("store_seo").select("*").eq("store_id", store.id).maybeSingle(),
  ]);

  const globalSettings = mapGlobalSeoForm(
    { id: store.id, name: store.name, slug: store.slug },
    settingsResult.data,
    seoResult.data,
  );

  const content = generateRobotsTxt({
    storeSlug: store.slug,
    canonicalDomain: globalSettings.canonicalDomain,
    robotsTxt: globalSettings.robotsTxt,
    customRules: globalSettings.robotsRules as RobotsRule[],
  });

  return new NextResponse(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
