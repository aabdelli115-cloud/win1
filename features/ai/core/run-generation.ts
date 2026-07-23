import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/infrastructure/supabase/database.types";
import {
  completeGeneration,
  failGeneration,
  startGeneration,
} from "./generation-ledger";
import { getAiProviderForFeature } from "./provider-registry";
import { toAiError } from "./errors";
import type {
  AiFeature,
  AiImageRequest,
  AiImageResult,
  AiProviderId,
  AiRequestContext,
  AiTextRequest,
  AiTextResult,
} from "./types";

type Client = SupabaseClient<Database>;

type TrackedOptions = AiRequestContext & {
  feature: AiFeature;
  provider?: AiProviderId;
  model?: string;
  requestPayload: Record<string, Json | undefined>;
};

export async function runTrackedTextGeneration(
  supabase: Client,
  options: TrackedOptions,
  request: AiTextRequest,
): Promise<AiTextResult & { generationId: string }> {
  const provider = getAiProviderForFeature(options.feature, options.provider);
  const model = options.model ?? request.model ?? "provider-default";
  const generationId = await startGeneration(supabase, {
    ...options,
    provider: provider.id,
    model,
  });
  const startedAt = performance.now();

  try {
    const result = await provider.generateText({
      ...request,
      model: options.model,
    });
    await completeGeneration(supabase, generationId, {
      usage: result.usage,
      latencyMs: Math.round(performance.now() - startedAt),
      providerRequestId: result.providerRequestId,
      responseMetadata: {
        finishReason: result.finishReason,
        resolvedModel: result.model,
      },
    });
    return { ...result, generationId };
  } catch (error) {
    await failGeneration(
      supabase,
      generationId,
      error,
      Math.round(performance.now() - startedAt),
    );
    throw toAiError(error);
  }
}

export async function runTrackedImageGeneration(
  supabase: Client,
  options: TrackedOptions,
  request: AiImageRequest,
): Promise<AiImageResult & { generationId: string }> {
  const provider = getAiProviderForFeature("image", options.provider);
  const model = options.model ?? request.model ?? "provider-default";
  const generationId = await startGeneration(supabase, {
    ...options,
    feature: "image",
    provider: provider.id,
    model,
  });
  const startedAt = performance.now();

  try {
    const result = await provider.generateImage({
      ...request,
      model: options.model,
    });
    await completeGeneration(supabase, generationId, {
      usage: result.usage,
      latencyMs: Math.round(performance.now() - startedAt),
      providerRequestId: result.providerRequestId,
      responseMetadata: {
        imageCount: result.images.length,
        resolvedModel: result.model,
      },
    });
    return { ...result, generationId };
  } catch (error) {
    await failGeneration(
      supabase,
      generationId,
      error,
      Math.round(performance.now() - startedAt),
    );
    throw toAiError(error);
  }
}
