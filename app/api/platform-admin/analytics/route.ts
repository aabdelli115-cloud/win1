import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getCurrentAuthUser } from "@/infrastructure/auth/session";
import { getPlatformAnalytics } from "@/features/admin/lib/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = await createSupabaseServerClient();
  const user = await getCurrentAuthUser(supabase);

  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  return NextResponse.json(await getPlatformAnalytics(supabase), {
    headers: { "Cache-Control": "private, max-age=60, stale-while-revalidate=120" },
  });
}
