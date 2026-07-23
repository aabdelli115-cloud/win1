import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/infrastructure/supabase/database.types";
import { runTrackedTextGeneration } from "@/features/ai/core/run-generation";
import type { AiRequestContext } from "@/features/ai/core/types";
import { AiError } from "@/features/ai/core/errors";
import {
  contentGenerationSchema,
  type ContentGenerationInput,
} from "../lib/schema";
import { buildContentMessages } from "../lib/prompts";

type Client = SupabaseClient<Database>;

export type ContentGenerationResult = {
  generationId: string;
  documentId: string | null;
  content: string;
  provider: string;
  model: string;
  usage: { inputTokens: number; outputTokens: number; totalTokens: number };
};

export async function generateContent(
  supabase: Client,
  context: AiRequestContext,
  rawInput: ContentGenerationInput,
): Promise<ContentGenerationResult> {
  const input = contentGenerationSchema.parse(rawInput);
  const result = await runTrackedTextGeneration(
    supabase,
    {
      ...context,
      feature: "content",
      provider: input.provider,
      model: input.model,
      requestPayload: {
        contentType: input.contentType,
        language: input.language,
        tone: input.tone,
        keywordCount: input.keywords.length,
        save: input.save,
      },
    },
    {
      messages: buildContentMessages(input),
      model: input.model,
      temperature: 0.7,
      maxOutputTokens: input.contentType === "blog_post" ? 4_096 : 2_048,
    },
  );

  let documentId: string | null = null;
  if (input.save) {
    const { data, error } = await supabase
      .from("ai_content_documents")
      .insert({
        store_id: context.storeId,
        created_by: context.userId,
        generation_id: result.generationId,
        title: titleFor(input),
        content_type: input.contentType,
        language: input.language,
        tone: input.tone,
        prompt: input.subject,
        content: result.text,
        metadata: {
          provider: result.provider,
          model: result.model,
          keywords: input.keywords,
        },
      })
      .select("id")
      .single();

    if (error || !data) {
      throw new AiError(
        "persistence_error",
        "Generated content could not be saved.",
        {
          cause: error,
        },
      );
    }
    documentId = data.id;
  }

  return {
    generationId: result.generationId,
    documentId,
    content: result.text,
    provider: result.provider,
    model: result.model,
    usage: result.usage,
  };
}

function titleFor(input: ContentGenerationInput): string {
  const subject = input.subject.replace(/\s+/g, " ").trim();
  return subject.length <= 80 ? subject : `${subject.slice(0, 77)}…`;
}
