import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/infrastructure/supabase/database.types";
import type {
  AiFeature,
  AiProviderId,
  AiRequestContext,
  AiUsage,
} from "./types";
import { AiError, toAiError } from "./errors";

type Client = SupabaseClient<Database>;

type StartGenerationInput = AiRequestContext & {
  feature: AiFeature;
  provider: AiProviderId;
  model: string;
  requestPayload: Record<string, Json | undefined>;
};

export async function startGeneration(
  supabase: Client,
  input: StartGenerationInput,
): Promise<string> {
  const { data, error } = await supabase
    .from("ai_generations")
    .insert({
      store_id: input.storeId,
      user_id: input.userId,
      feature: input.feature,
      provider: input.provider,
      model: input.model,
      request_payload: input.requestPayload,
    })
    .select("id")
    .single();

  if (error || !data) {
    throw new AiError("persistence_error", "Unable to record AI generation.", {
      cause: error,
    });
  }
  return data.id;
}

export async function completeGeneration(
  supabase: Client,
  generationId: string,
  result: {
    usage: AiUsage;
    latencyMs: number;
    providerRequestId: string | null;
    responseMetadata?: Record<string, Json | undefined>;
    estimatedCostUsd?: number;
  },
): Promise<void> {
  const { error } = await supabase
    .from("ai_generations")
    .update({
      status: "completed",
      input_tokens: result.usage.inputTokens,
      output_tokens: result.usage.outputTokens,
      estimated_cost_usd: result.estimatedCostUsd ?? 0,
      latency_ms: result.latencyMs,
      provider_request_id: result.providerRequestId,
      response_metadata: result.responseMetadata ?? {},
      completed_at: new Date().toISOString(),
    })
    .eq("id", generationId);

  if (error) {
    throw new AiError(
      "persistence_error",
      "Unable to finalize AI generation.",
      {
        cause: error,
      },
    );
  }
}

export async function failGeneration(
  supabase: Client,
  generationId: string,
  error: unknown,
  latencyMs: number,
): Promise<void> {
  const aiError = toAiError(error);
  await supabase
    .from("ai_generations")
    .update({
      status: "failed",
      latency_ms: latencyMs,
      error_code: aiError.code,
      error_message: aiError.message.slice(0, 1_000),
      completed_at: new Date().toISOString(),
    })
    .eq("id", generationId);
}
