import { AiError } from "../errors";
import type {
  AiImageRequest,
  AiImageResult,
  AiProvider,
  AiTextRequest,
  AiTextResult,
} from "../types";
import type { AiProviderConfig } from "../config";
import { fetchAiProvider } from "./http";

type AnthropicResponse = {
  id?: string;
  model?: string;
  stop_reason?: string;
  content?: Array<{ type?: string; text?: string }>;
  usage?: { input_tokens?: number; output_tokens?: number };
};

export class AnthropicProvider implements AiProvider {
  readonly id = "anthropic" as const;
  readonly capabilities = {
    text: true,
    image: false,
    assistant: true,
  } as const;

  constructor(private readonly config: AiProviderConfig) {}

  async generateText(request: AiTextRequest): Promise<AiTextResult> {
    const model = request.model ?? this.config.textModel;
    const system = request.messages
      .filter((message) => message.role === "system")
      .map((message) => message.content)
      .join("\n\n");
    const messages = request.messages
      .filter((message) => message.role !== "system")
      .map((message) => ({ role: message.role, content: message.content }));

    const response = await fetchAiProvider(
      this.id,
      `${this.config.baseUrl}/messages`,
      {
        method: "POST",
        headers: {
          "x-api-key": this.config.apiKey,
          "anthropic-version": "2023-06-01",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          system: system || undefined,
          messages,
          max_tokens: request.maxOutputTokens ?? 2_048,
          temperature: request.temperature,
        }),
      },
      this.config.timeoutMs,
      request.signal,
    );

    const data = (await response.json()) as AnthropicResponse;
    const text =
      data.content
        ?.filter((block) => block.type === "text" && block.text)
        .map((block) => block.text)
        .join("") ?? "";
    if (!text) {
      throw new AiError("provider_error", "Anthropic returned no text.", {
        status: 502,
      });
    }

    const inputTokens = data.usage?.input_tokens ?? 0;
    const outputTokens = data.usage?.output_tokens ?? 0;
    return {
      provider: this.id,
      model: data.model ?? model,
      text,
      finishReason: data.stop_reason ?? null,
      usage: {
        inputTokens,
        outputTokens,
        totalTokens: inputTokens + outputTokens,
      },
      providerRequestId: data.id ?? response.headers.get("request-id"),
    };
  }

  async generateImage(_request: AiImageRequest): Promise<AiImageResult> {
    throw new AiError(
      "provider_unsupported",
      "Anthropic does not support image generation.",
      { status: 400 },
    );
  }
}
