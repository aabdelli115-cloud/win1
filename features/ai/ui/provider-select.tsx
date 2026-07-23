"use client";

import { useEffect, useState } from "react";
import type { AiProviderId, AiProviderSummary } from "../core/types";

type ProviderSelectProps = {
  value: AiProviderId | "";
  onChange: (provider: AiProviderId | "") => void;
  capability?: "text" | "image" | "assistant";
  disabled?: boolean;
  id?: string;
};

export function ProviderSelect({
  value,
  onChange,
  capability = "text",
  disabled,
  id = "ai-provider",
}: ProviderSelectProps) {
  const [providers, setProviders] = useState<AiProviderSummary[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/ai/providers", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((body: { providers?: AiProviderSummary[] } | null) => {
        setProviders(body?.providers ?? []);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  return (
    <select
      id={id}
      value={value}
      onChange={(event) => onChange(event.target.value as AiProviderId | "")}
      disabled={disabled}
      className="border-border bg-background h-10 rounded-xl border px-3 text-sm"
    >
      <option value="">Automatic provider</option>
      {providers
        .filter(
          (provider) =>
            provider.configured && provider.capabilities[capability],
        )
        .map((provider) => (
          <option key={provider.id} value={provider.id}>
            {provider.id}
          </option>
        ))}
    </select>
  );
}
