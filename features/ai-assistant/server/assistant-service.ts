import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/infrastructure/supabase/database.types";
import { runTrackedTextGeneration } from "@/features/ai/core/run-generation";
import {
  getAiProviderForFeature,
  listAiProviders,
} from "@/features/ai/core/provider-registry";
import {
  AI_PROVIDERS,
  type AiMessage,
  type AiProviderId,
  type AiRequestContext,
} from "@/features/ai/core/types";
import { AiError } from "@/features/ai/core/errors";
import {
  assistantMessageSchema,
  type AssistantMessageInput,
} from "../lib/schema";

type Client = SupabaseClient<Database>;

const DEFAULT_SYSTEM_PROMPT = [
  "You are WinMax AI Assistant for ecommerce merchants.",
  "Help with strategy, merchandising, operations, marketing, and clear business writing.",
  "Do not claim to have changed store data or accessed information that was not provided.",
  "Be concise, practical, and explicit about assumptions.",
].join("\n");

export async function sendAssistantMessage(
  supabase: Client,
  context: AiRequestContext,
  rawInput: AssistantMessageInput,
): Promise<{
  conversationId: string;
  generationId: string;
  message: { role: "assistant"; content: string };
  provider: string;
  model: string;
}> {
  const input = assistantMessageSchema.parse(rawInput);
  let conversation;
  if (input.conversationId) {
    conversation = await loadConversation(
      supabase,
      context.storeId,
      input.conversationId,
    );
  } else {
    const provider = getAiProviderForFeature("assistant", input.provider);
    const providerSummary = listAiProviders().find(
      (item) => item.id === provider.id,
    );
    conversation = await createConversation(supabase, context, {
      provider: provider.id,
      model:
        input.model ?? providerSummary?.defaultTextModel ?? "provider-default",
      systemPrompt: input.systemPrompt ?? DEFAULT_SYSTEM_PROMPT,
      firstMessage: input.message,
    });
  }

  if (!conversation) {
    throw new AiError("invalid_request", "Conversation not found.", {
      status: 404,
    });
  }
  const conversationProvider = parseProvider(conversation.provider);
  getAiProviderForFeature("assistant", conversationProvider);

  const { error: userMessageError } = await supabase
    .from("ai_messages")
    .insert({
      conversation_id: conversation.id,
      store_id: context.storeId,
      role: "user",
      content: input.message,
    });
  if (userMessageError) {
    throw new AiError(
      "persistence_error",
      "Unable to save assistant message.",
      {
        cause: userMessageError,
      },
    );
  }

  const { data: history, error: historyError } = await supabase
    .from("ai_messages")
    .select("role, content")
    .eq("conversation_id", conversation.id)
    .eq("store_id", context.storeId)
    .order("created_at", { ascending: true })
    .limit(40);
  if (historyError) {
    throw new AiError(
      "persistence_error",
      "Unable to load conversation history.",
      {
        cause: historyError,
      },
    );
  }

  const messages: AiMessage[] = [
    {
      role: "system",
      content:
        input.systemPrompt ??
        conversation.system_prompt ??
        DEFAULT_SYSTEM_PROMPT,
    },
    ...(history ?? []).map((message) => ({
      role: message.role as AiMessage["role"],
      content: message.content,
    })),
  ];

  const result = await runTrackedTextGeneration(
    supabase,
    {
      ...context,
      feature: "assistant",
      provider: conversationProvider,
      model: input.model ?? conversation.model,
      requestPayload: {
        conversationId: conversation.id,
        historyMessages: history?.length ?? 0,
      },
    },
    {
      messages,
      model: input.model ?? conversation.model,
      temperature: 0.5,
      maxOutputTokens: 2_048,
    },
  );

  const { error: assistantMessageError } = await supabase
    .from("ai_messages")
    .insert({
      conversation_id: conversation.id,
      store_id: context.storeId,
      generation_id: result.generationId,
      role: "assistant",
      content: result.text,
      metadata: { provider: result.provider, model: result.model },
    });
  if (assistantMessageError) {
    throw new AiError(
      "persistence_error",
      "Unable to save assistant response.",
      {
        cause: assistantMessageError,
      },
    );
  }

  await supabase
    .from("ai_conversations")
    .update({ provider: result.provider, model: result.model })
    .eq("id", conversation.id)
    .eq("store_id", context.storeId);

  return {
    conversationId: conversation.id,
    generationId: result.generationId,
    message: { role: "assistant", content: result.text },
    provider: result.provider,
    model: result.model,
  };
}

async function loadConversation(
  supabase: Client,
  storeId: string,
  conversationId: string,
) {
  const { data } = await supabase
    .from("ai_conversations")
    .select("*")
    .eq("id", conversationId)
    .eq("store_id", storeId)
    .maybeSingle();
  return data;
}

function parseProvider(value: string): AiProviderId {
  if (AI_PROVIDERS.includes(value as AiProviderId)) {
    return value as AiProviderId;
  }
  throw new AiError("invalid_request", "Conversation provider is invalid.", {
    status: 400,
  });
}

async function createConversation(
  supabase: Client,
  context: AiRequestContext,
  input: {
    provider: string;
    model: string;
    systemPrompt: string;
    firstMessage: string;
  },
) {
  const title =
    input.firstMessage.length <= 80
      ? input.firstMessage
      : `${input.firstMessage.slice(0, 77)}…`;
  const { data, error } = await supabase
    .from("ai_conversations")
    .insert({
      store_id: context.storeId,
      created_by: context.userId,
      title,
      provider: input.provider,
      model: input.model,
      system_prompt: input.systemPrompt,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new AiError("persistence_error", "Unable to create conversation.", {
      cause: error,
    });
  }
  return data;
}
