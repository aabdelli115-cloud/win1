import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/infrastructure/supabase/database.types";
import type { AiFeature } from "../core/types";
import { AiError } from "../core/errors";

const DEFAULT_LIMITS: Record<AiFeature, number> = {
  content: 30,
  image: 8,
  assistant: 40,
  analytics: 60,
};

export async function assertAiRateLimit(
  supabase: SupabaseClient<Database>,
  storeId: string,
  feature: AiFeature,
): Promise<void> {
  const limit = configuredLimit(feature);
  const since = new Date(Date.now() - 60_000).toISOString();
  const { count, error } = await supabase
    .from("ai_generations")
    .select("id", { count: "exact", head: true })
    .eq("store_id", storeId)
    .eq("feature", feature)
    .gte("created_at", since);

  if (error) return;
  if ((count ?? 0) >= limit) {
    throw new AiError(
      "rate_limited",
      `AI ${feature} request limit exceeded. Try again shortly.`,
      { status: 429 },
    );
  }
}

function configuredLimit(feature: AiFeature): number {
  const key = `AI_${feature.toUpperCase()}_REQUESTS_PER_MINUTE`;
  const value = Number(process.env[key]);
  return Number.isInteger(value) && value > 0 ? value : DEFAULT_LIMITS[feature];
}
