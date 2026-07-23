import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/infrastructure/supabase/admin";
import { isSupabaseAdminConfigured } from "@/shared/config/env";
import { getIntegrationsDueForSync } from "@/features/integrations/lib/queries";
import {
  computeNextSyncAt,
  runIntegrationSync,
} from "@/features/integrations/lib/sync-engine";

export const dynamic = "force-dynamic";

function authorizeCron(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;
  const auth = request.headers.get("authorization");
  return auth === `Bearer ${secret}`;
}

export async function POST(request: Request) {
  if (!authorizeCron(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Supabase admin not configured" }, { status: 503 });
  }

  const supabase = createSupabaseAdminClient();
  const due = await getIntegrationsDueForSync(supabase);
  const results: Array<{ integrationId: string; status: string }> = [];

  for (const job of due) {
    const { data: integration } = await supabase
      .from("store_integrations")
      .select("*")
      .eq("id", job.integrationId)
      .single();

    if (!integration) continue;

    const { data: syncRun } = await supabase
      .from("integration_sync_runs")
      .insert({
        store_id: job.storeId,
        integration_id: job.integrationId,
        status: "running",
        trigger_type: "auto",
      })
      .select("id")
      .single();

    try {
      const result = await runIntegrationSync(
        supabase,
        job.integrationId,
        job.storeId,
        job.provider,
        (integration.config ?? {}) as Record<string, unknown>,
      );

      const status = result.error ? "failed" : "completed";

      if (syncRun) {
        await supabase
          .from("integration_sync_runs")
          .update({
            status,
            records_processed: result.recordsProcessed,
            error_message: result.error ?? null,
            completed_at: new Date().toISOString(),
          })
          .eq("id", syncRun.id);
      }

      await supabase
        .from("store_integrations")
        .update({
          last_sync_at: new Date().toISOString(),
          next_sync_at: computeNextSyncAt(integration.auto_sync_interval_minutes),
        })
        .eq("id", job.integrationId);

      await supabase.from("integration_logs").insert({
        store_id: job.storeId,
        integration_id: job.integrationId,
        log_type: "sync",
        level: result.error ? "error" : "info",
        message: result.error ?? `Auto sync completed (${result.recordsProcessed} records)`,
        metadata: { trigger: "auto", recordsProcessed: result.recordsProcessed },
      });

      results.push({ integrationId: job.integrationId, status });
    } catch {
      results.push({ integrationId: job.integrationId, status: "failed" });
    }
  }

  return NextResponse.json({ processed: results.length, results });
}
