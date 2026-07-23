import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/infrastructure/supabase/admin";
import { retryFailedWebhookDeliveries } from "@/features/apps/lib/webhooks";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createSupabaseAdminClient();
  await retryFailedWebhookDeliveries(supabase);

  return NextResponse.json({ ok: true });
}
