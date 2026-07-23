export const AI_PROVIDERS = ["openai", "anthropic", "google"] as const;
export type AiProviderId = (typeof AI_PROVIDERS)[number];

export const AI_FEATURES = [
  "content",
  "image",
  "assistant",
  "analytics",
] as const;
export type AiFeature = (typeof AI_FEATURES)[number];

export type AiRole = "system" | "user" | "assistant";

export type AiMessage = {
  role: AiRole;
  content: string;
};

export type AiUsage = {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
};

export type AiTextRequest = {
  messages: AiMessage[];
  model?: string;
  temperature?: number;
  maxOutputTokens?: number;
  responseFormat?: "text" | "json";
  signal?: AbortSignal;
};

export type AiTextResult = {
  provider: AiProviderId;
  model: string;
  text: string;
  finishReason: string | null;
  usage: AiUsage;
  providerRequestId: string | null;
};

export const AI_IMAGE_SIZES = ["1024x1024", "1536x1024", "1024x1536"] as const;
export type AiImageSize = (typeof AI_IMAGE_SIZES)[number];

export type AiImageRequest = {
  prompt: string;
  model?: string;
  size?: AiImageSize;
  quality?: "standard" | "high";
  count?: number;
  signal?: AbortSignal;
};

export type AiGeneratedImage = {
  bytes: Uint8Array;
  mimeType: string;
  revisedPrompt: string | null;
};

export type AiImageResult = {
  provider: AiProviderId;
  model: string;
  images: AiGeneratedImage[];
  usage: AiUsage;
  providerRequestId: string | null;
};

export type AiProviderCapabilities = {
  text: boolean;
  image: boolean;
  assistant: boolean;
};

export interface AiProvider {
  readonly id: AiProviderId;
  readonly capabilities: AiProviderCapabilities;
  generateText(request: AiTextRequest): Promise<AiTextResult>;
  generateImage(request: AiImageRequest): Promise<AiImageResult>;
}

export type AiProviderSummary = {
  id: AiProviderId;
  configured: boolean;
  capabilities: AiProviderCapabilities;
  defaultTextModel: string;
  defaultImageModel: string | null;
};

export type AiRequestContext = {
  storeId: string;
  userId: string;
};

export type AiGenerationRecord = {
  id: string;
  storeId: string;
  userId: string;
  feature: AiFeature;
  provider: AiProviderId;
  model: string;
  status: "pending" | "completed" | "failed";
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
  estimatedCostUsd: number;
  createdAt: string;
};
