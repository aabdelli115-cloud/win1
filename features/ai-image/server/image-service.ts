import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/infrastructure/supabase/database.types";
import { runTrackedImageGeneration } from "@/features/ai/core/run-generation";
import type { AiRequestContext } from "@/features/ai/core/types";
import { AiError } from "@/features/ai/core/errors";
import {
  imageGenerationSchema,
  type ImageGenerationInput,
} from "../lib/schema";

type Client = SupabaseClient<Database>;

export type GeneratedImageAsset = {
  id: string;
  url: string;
  storagePath: string;
  mimeType: string;
  revisedPrompt: string | null;
};

export async function generateImages(
  supabase: Client,
  context: AiRequestContext,
  rawInput: ImageGenerationInput,
): Promise<{
  generationId: string;
  provider: string;
  model: string;
  images: GeneratedImageAsset[];
}> {
  const input = imageGenerationSchema.parse(rawInput);
  const composedPrompt = [
    input.prompt,
    input.style ? `Visual style: ${input.style}.` : "",
    input.negativePrompt ? `Avoid: ${input.negativePrompt}.` : "",
    "Create original commercial-safe ecommerce imagery. Do not render brand logos or text unless explicitly requested.",
  ]
    .filter(Boolean)
    .join("\n");

  const result = await runTrackedImageGeneration(
    supabase,
    {
      ...context,
      feature: "image",
      provider: input.provider,
      model: input.model,
      requestPayload: {
        size: input.size,
        quality: input.quality,
        count: input.count,
        style: input.style,
      },
    },
    {
      prompt: composedPrompt,
      size: input.size,
      quality: input.quality,
      count: input.count,
      model: input.model,
    },
  );

  const [width, height] = input.size.split("x").map(Number);
  const assets: GeneratedImageAsset[] = [];

  for (const [index, image] of result.images.entries()) {
    const extension = extensionForMime(image.mimeType);
    const storagePath = `${context.storeId}/generations/${result.generationId}/${index}.${extension}`;
    const { error: uploadError } = await supabase.storage
      .from("ai-assets")
      .upload(storagePath, image.bytes, {
        contentType: image.mimeType,
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadError) {
      throw new AiError(
        "storage_error",
        "Generated image could not be stored.",
        {
          cause: uploadError,
        },
      );
    }

    const { data: publicData } = supabase.storage
      .from("ai-assets")
      .getPublicUrl(storagePath);

    const { data, error } = await supabase
      .from("ai_image_assets")
      .insert({
        store_id: context.storeId,
        created_by: context.userId,
        generation_id: result.generationId,
        prompt: input.prompt,
        revised_prompt: image.revisedPrompt,
        storage_path: storagePath,
        public_url: publicData.publicUrl,
        mime_type: image.mimeType,
        width,
        height,
        metadata: {
          style: input.style,
          quality: input.quality,
          provider: result.provider,
          model: result.model,
        },
      })
      .select("id")
      .single();

    if (error || !data) {
      await supabase.storage.from("ai-assets").remove([storagePath]);
      throw new AiError(
        "persistence_error",
        "Generated image could not be indexed.",
        {
          cause: error,
        },
      );
    }

    assets.push({
      id: data.id,
      url: publicData.publicUrl,
      storagePath,
      mimeType: image.mimeType,
      revisedPrompt: image.revisedPrompt,
    });
  }

  return {
    generationId: result.generationId,
    provider: result.provider,
    model: result.model,
    images: assets,
  };
}

function extensionForMime(mimeType: string): "png" | "jpg" | "webp" {
  if (mimeType === "image/jpeg") return "jpg";
  if (mimeType === "image/webp") return "webp";
  return "png";
}
