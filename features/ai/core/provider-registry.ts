import "server-only";

import { AiError } from "./errors";
import {
  getAiProviderConfig,
  getDefaultAiProvider,
  isAiProviderConfigured,
} from "./config";
import { OpenAiProvider } from "./providers/openai";
import { AnthropicProvider } from "./providers/anthropic";
import { GoogleAiProvider } from "./providers/google";
import {
  AI_PROVIDERS,
  type AiFeature,
  type AiProvider,
  type AiProviderId,
  type AiProviderSummary,
} from "./types";

const CAPABILITIES = {
  openai: { text: true, image: true, assistant: true },
  anthropic: { text: true, image: false, assistant: true },
  google: { text: true, image: true, assistant: true },
} as const;

export function getAiProvider(providerId?: AiProviderId): AiProvider {
  const id = providerId ?? getDefaultAiProvider();
  const config = getAiProviderConfig(id);
  if (!config) {
    throw new AiError(
      "provider_not_configured",
      `${id} is not configured on the server.`,
      { status: 503 },
    );
  }

  switch (id) {
    case "openai":
      return new OpenAiProvider(config);
    case "anthropic":
      return new AnthropicProvider(config);
    case "google":
      return new GoogleAiProvider(config);
  }
}

export function getAiProviderForFeature(
  feature: AiFeature,
  requested?: AiProviderId,
): AiProvider {
  const provider = requested
    ? getAiProvider(requested)
    : selectConfiguredProvider(feature);
  const supported =
    feature === "image"
      ? provider.capabilities.image
      : feature === "assistant"
        ? provider.capabilities.assistant
        : provider.capabilities.text;

  if (!supported) {
    throw new AiError(
      "provider_unsupported",
      `${provider.id} does not support the ${feature} feature.`,
      { status: 400 },
    );
  }

  return provider;
}

function selectConfiguredProvider(feature: AiFeature): AiProvider {
  const defaultId = getDefaultAiProvider();
  const candidates = [
    defaultId,
    ...AI_PROVIDERS.filter((id) => id !== defaultId),
  ];

  for (const id of candidates) {
    if (!isAiProviderConfigured(id)) continue;
    const capabilities = CAPABILITIES[id];
    const supported =
      feature === "image"
        ? capabilities.image
        : feature === "assistant"
          ? capabilities.assistant
          : capabilities.text;
    if (supported) return getAiProvider(id);
  }

  throw new AiError(
    "provider_not_configured",
    `No configured AI provider supports the ${feature} feature.`,
    { status: 503 },
  );
}

export function listAiProviders(): AiProviderSummary[] {
  return AI_PROVIDERS.map((id) => {
    const config = getAiProviderConfig(id);
    return {
      id,
      configured: isAiProviderConfigured(id),
      capabilities: CAPABILITIES[id],
      defaultTextModel:
        config?.textModel ??
        (id === "openai"
          ? "gpt-5-mini"
          : id === "anthropic"
            ? "claude-sonnet-4-5"
            : "gemini-2.5-flash"),
      defaultImageModel: config?.imageModel ?? null,
    };
  });
}
