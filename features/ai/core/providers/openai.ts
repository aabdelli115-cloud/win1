import { AiError } from "../errors";
import type {
  AiImageRequest,
  AiImageResult,
  AiProvider,
  AiTextRequest,
  AiTextResult,
} from "../types";
import type { AiProviderConfig } from "../config";
import { decodeBase64, emptyUsage, fetchAiProvider } from "./http";

type OpenAiResponse = {
  id?: string;
  model?: string;
  output_text?: string;
  output?: Array<{
    type?: string;
    content?: Array<{ type?: string; text?: string }>;
  }>;
  status?: string;
  usage?: {
    input_tokens?: number;
    output_tokens?: number;
    total_tokens?: number;
  };
};

type OpenAiImageResponse = {
  data?: Array<{ b64_json?: string; revised_prompt?: string }>;
  usage?: {
    input_tokens?: number;
    output_tokens?: number;
    total_tokens?: number;
  };
};

function outputText(response: OpenAiResponse): string {
  if (response.output_text) return response.output_text;
  return (
    response.output
      ?.flatMap((item) => item.content ?? [])
      .filter((item) => item.type === "output_text" && item.text)
      .map((item) => item.text)
      .join("") ?? ""
  );
}

export class OpenAiProvider implements AiProvider {
  readonly id = "openai" as const;
  readonly capabilities = { text: true, image: true, assistant: true } as const;

  constructor(private readonly config: AiProviderConfig) {}

  async generateText(request: AiTextRequest): Promise<AiTextResult> {
    const model = request.model ?? this.config.textModel;
    const response = await fetchAiProvider(
      this.id,
      `${this.config.baseUrl}/responses`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.config.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          input: request.messages.map((message) => ({
            role: message.role,
            content: message.content,
          })),
          temperature: request.temperature,
          max_output_tokens: request.maxOutputTokens,
          text:
            request.responseFormat === "json"
              ? { format: { type: "json_object" } }
              : undefined,
        }),
      },
      this.config.timeoutMs,
      request.signal,
    );

    const data = (await response.json()) as OpenAiResponse;
    const text = outputText(data);
    if (!text) {
      throw new AiError("provider_error", "OpenAI returned no text.", {
        status: 502,
      });
    }

    const inputTokens = data.usage?.input_tokens ?? 0;
    const outputTokens = data.usage?.output_tokens ?? 0;
    return {
      provider: this.id,
      model: data.model ?? model,
      text,
      finishReason: data.status ?? null,
      usage: {
        inputTokens,
        outputTokens,
        totalTokens: data.usage?.total_tokens ?? inputTokens + outputTokens,
      },
      providerRequestId: data.id ?? response.headers.get("x-request-id"),
    };
  }

  async generateImage(request: AiImageRequest): Promise<AiImageResult> {
    const model = request.model ?? this.config.imageModel;
    if (!model) {
      throw new AiError(
        "provider_unsupported",
        "OpenAI image generation is disabled.",
        {
          status: 400,
        },
      );
    }

    const response = await fetchAiProvider(
      this.id,
      `${this.config.baseUrl}/images/generations`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.config.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          prompt: request.prompt,
          size: request.size ?? "1024x1024",
          quality: request.quality ?? "standard",
          n: request.count ?? 1,
        }),
      },
      this.config.timeoutMs,
      request.signal,
    );

    const data = (await response.json()) as OpenAiImageResponse;
    const images =
      data.data
        ?.filter((image) => image.b64_json)
        .map((image) => ({
          bytes: decodeBase64(image.b64_json!),
          mimeType: "image/png",
          revisedPrompt: image.revised_prompt ?? null,
        })) ?? [];

    if (images.length === 0) {
      throw new AiError("provider_error", "OpenAI returned no image.", {
        status: 502,
      });
    }

    const usage = data.usage
      ? {
          inputTokens: data.usage.input_tokens ?? 0,
          outputTokens: data.usage.output_tokens ?? 0,
          totalTokens: data.usage.total_tokens ?? 0,
        }
      : emptyUsage();

    return {
      provider: this.id,
      model,
      images,
      usage,
      providerRequestId: response.headers.get("x-request-id"),
    };
  }
}
