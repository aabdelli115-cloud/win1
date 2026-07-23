import { z } from "zod";
import { AI_IMAGE_SIZES, AI_PROVIDERS } from "@/features/ai/core/types";

export const imageGenerationSchema = z.object({
  prompt: z.string().trim().min(3).max(4_000),
  negativePrompt: z.string().trim().max(2_000).default(""),
  style: z.string().trim().max(100).default("product photography"),
  size: z.enum(AI_IMAGE_SIZES).default("1024x1024"),
  quality: z.enum(["standard", "high"]).default("standard"),
  count: z.number().int().min(1).max(4).default(1),
  provider: z.enum(AI_PROVIDERS).optional(),
  model: z.string().trim().min(1).max(150).optional(),
});

export type ImageGenerationInput = z.infer<typeof imageGenerationSchema>;
