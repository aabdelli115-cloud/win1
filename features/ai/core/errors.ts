export type AiErrorCode =
  | "provider_not_configured"
  | "provider_unsupported"
  | "invalid_request"
  | "rate_limited"
  | "content_blocked"
  | "provider_timeout"
  | "provider_error"
  | "storage_error"
  | "persistence_error";

export class AiError extends Error {
  readonly code: AiErrorCode;
  readonly status: number;
  readonly providerStatus?: number;

  constructor(
    code: AiErrorCode,
    message: string,
    options?: { status?: number; providerStatus?: number; cause?: unknown },
  ) {
    super(message, { cause: options?.cause });
    this.name = "AiError";
    this.code = code;
    this.status = options?.status ?? 500;
    this.providerStatus = options?.providerStatus;
  }
}

export function toAiError(error: unknown): AiError {
  if (error instanceof AiError) return error;
  if (error instanceof SyntaxError) {
    return new AiError("invalid_request", "Request body must be valid JSON.", {
      status: 400,
      cause: error,
    });
  }
  if (error instanceof DOMException && error.name === "AbortError") {
    return new AiError(
      "provider_timeout",
      "The AI provider request timed out.",
      {
        status: 504,
        cause: error,
      },
    );
  }
  return new AiError("provider_error", "The AI provider request failed.", {
    cause: error,
  });
}

export function providerHttpError(
  provider: string,
  status: number,
  _body: string,
): AiError {
  if (status === 429) {
    return new AiError("rate_limited", `${provider} rate limit exceeded.`, {
      status: 429,
      providerStatus: status,
    });
  }
  if (status === 400 || status === 422) {
    return new AiError(
      "invalid_request",
      `${provider} rejected the AI request.`,
      { status: 400, providerStatus: status },
    );
  }
  return new AiError("provider_error", `${provider} request failed.`, {
    status: 502,
    providerStatus: status,
  });
}
