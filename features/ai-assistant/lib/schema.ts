import { z } from "zod";
import { AI_PROVIDERS } from "@/features/ai/core/types";

export const assistantMessageSchema = z.object({
  conversationId: z.string().uuid().optional(),
  message: z.string().trim().min(1).max(10_000),
  provider: z.enum(AI_PROVIDERS).optional(),
  model: z.string().trim().min(1).max(150).optional(),
  systemPrompt: z.string().trim().max(10_000).optional(),
});

export type AssistantMessageInput = z.infer<typeof assistantMessageSchema>;
