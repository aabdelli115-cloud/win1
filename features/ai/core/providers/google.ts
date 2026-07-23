import { AiError } from "../errors";
import type {
  AiImageRequest,
  AiImageResult,
  AiMessage,
  AiProvider,
  AiTextRequest,
  AiTextResult,
} from "../types";
import type { AiProviderConfig } from "../config";
import { decodeBase64, emptyUsage, fetchAiProvider } from "./http";

type GooglePart = {
  text?: string;
  inlineData?: { data?: string; mimeType?: string };
};

type GoogleResponse = {
  responseId?: string;
  modelVersion?: string;
  candidates?: Array<{
    finishReason?: string;
    content?: { parts?: GooglePart[] };
  }>;
  usageMetadata?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
    totalTokenCount?: number;
  };
};

function toGoogleRole(role: AiMessage["role"]): "user" | "model" {
  return role === "assistant" ? "model" : "user";
}

export class GoogleAiProvider implements AiProvider {
  readonly id = "google" as const;
  readonly capabilities = { text: true, image: true, assistant: true } as const;

  constructor(private readonly config: AiProviderConfig) {}

  private endpoint(model: string): string {
    return `${this.config.baseUrl}/models/${encodeURIComponent(model)}:generateContent`;
  }

  async generateText(request: AiTextRequest): Promise<AiTextResult> {
    const model = request.model ?? this.config.textModel;
    const system = request.messages
      .filter((message) => message.role === "system")
      .map((message) => message.content)
      .join("\n\n");
    const contents = request.messages
      .filter((message) => message.role !== "system")
      .map((message) => ({
        role: toGoogleRole(message.role),
        parts: [{ text: message.content }],
      }));

    const response = await fetchAiProvider(
      this.id,
      this.endpoint(model),
      {
        method: "POST",
        headers: {
          "x-goog-api-key": this.config.apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          systemInstruction: system ? { parts: [{ text: system }] } : undefined,
          contents,
          generationConfig: {
            temperature: request.temperature,
            maxOutputTokens: request.maxOutputTokens,
            responseMimeType:
              request.responseFormat === "json"
                ? "application/json"
                : "text/plain",
          },
        }),
      },
      this.config.timeoutMs,
      request.signal,
    );

    const data = (await response.json()) as GoogleResponse;
    const candidate = data.candidates?.[0];
    const text =
      candidate?.content?.parts
        ?.filter((part) => part.text)
        .map((part) => part.text)
        .join("") ?? "";
    if (!text) {
      throw new AiError("provider_error", "Google AI returned no text.", {
        status: 502,
      });
    }

    const inputTokens = data.usageMetadata?.promptTokenCount ?? 0;
    const outputTokens = data.usageMetadata?.candidatesTokenCount ?? 0;
    return {
      provider: this.id,
      model: data.modelVersion ?? model,
      text,
      finishReason: candidate?.finishReason ?? null,
      usage: {
        inputTokens,
        outputTokens,
        totalTokens:
          data.usageMetadata?.totalTokenCount ?? inputTokens + outputTokens,
      },
      providerRequestId: data.responseId ?? null,
    };
  }

  async generateImage(request: AiImageRequest): Promise<AiImageResult> {
    const model = request.model ?? this.config.imageModel;
    if (!model) {
      throw new AiError(
        "provider_unsupported",
        "Google image generation is disabled.",
        {
          status: 400,
        },
      );
    }

    const response = await fetchAiProvider(
      this.id,
      this.endpoint(model),
      {
        method: "POST",
        headers: {
          "x-goog-api-key": this.config.apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: request.prompt }] }],
          generationConfig: { responseModalities: ["TEXT", "IMAGE"] },
        }),
      },
      this.config.timeoutMs,
      request.signal,
    );

    const data = (await response.json()) as GoogleResponse;
    const parts = data.candidates?.[0]?.content?.parts ?? [];
    const revisedPrompt =
      parts
        .filter((part) => part.text)
        .map((part) => part.text)
        .join("\n") || null;
    const images = parts
      .filter((part) => part.inlineData?.data)
      .map((part) => ({
        bytes: decodeBase64(part.inlineData!.data!),
        mimeType: part.inlineData?.mimeType ?? "image/png",
        revisedPrompt,
      }));

    if (images.length === 0) {
      throw new AiError("provider_error", "Google AI returned no image.", {
        status: 502,
      });
    }

    const usage = data.usageMetadata
      ? {
          inputTokens: data.usageMetadata.promptTokenCount ?? 0,
          outputTokens: data.usageMetadata.candidatesTokenCount ?? 0,
          totalTokens: data.usageMetadata.totalTokenCount ?? 0,
        }
      : emptyUsage();

    return {
      provider: this.id,
      model: data.modelVersion ?? model,
      images,
      usage,
      providerRequestId: data.responseId ?? null,
    };
  }
}
