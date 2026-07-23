import { z } from "zod";
import { AI_PROVIDERS } from "@/features/ai/core/types";

export const CONTENT_TYPES = [
  "product_description",
  "marketing_copy",
  "email",
  "blog_post",
  "seo",
  "social_post",
  "translation",
  "custom",
] as const;

export const contentGenerationSchema = z.object({
  contentType: z.enum(CONTENT_TYPES),
  subject: z.string().trim().min(2).max(5_000),
  instructions: z.string().trim().max(5_000).default(""),
  language: z.string().trim().min(2).max(20).default("en"),
  tone: z.string().trim().min(2).max(50).default("professional"),
  keywords: z.array(z.string().trim().min(1).max(100)).max(30).default([]),
  provider: z.enum(AI_PROVIDERS).optional(),
  model: z.string().trim().min(1).max(150).optional(),
  save: z.boolean().default(true),
});

export type ContentGenerationInput = z.infer<typeof contentGenerationSchema>;
