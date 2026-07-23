import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/infrastructure/supabase/database.types";
import type { AiRequestContext } from "@/features/ai/core/types";
import { AiError } from "@/features/ai/core/errors";
import { analyticsQuerySchema, type AnalyticsQuery } from "../lib/schema";

type Client = SupabaseClient<Database>;

export type AiAnalyticsSnapshot = {
  period: { from: string; to: string };
  totals: {
    requests: number;
    successful: number;
    failed: number;
    inputTokens: number;
    outputTokens: number;
    estimatedCostUsd: number;
    averageLatencyMs: number;
  };
  daily: Array<{
    date: string;
    requests: number;
    tokens: number;
    estimatedCostUsd: number;
  }>;
  byProvider: Array<{ provider: string; requests: number; tokens: number }>;
  byFeature: Array<{ feature: string; requests: number; tokens: number }>;
};

export async function getAiAnalytics(
  supabase: Client,
  context: AiRequestContext,
  rawQuery: AnalyticsQuery,
): Promise<AiAnalyticsSnapshot> {
  const query = analyticsQuerySchema.parse(rawQuery);
  const { data, error } = await supabase
    .from("ai_usage_daily")
    .select(
      "usage_date, feature, provider, total_requests, successful_requests, failed_requests, input_tokens, output_tokens, estimated_cost_usd, total_latency_ms, completed_requests",
    )
    .eq("store_id", context.storeId)
    .gte("usage_date", dateKey(query.from))
    .lte("usage_date", dateKey(query.to))
    .order("usage_date", { ascending: true });

  if (error) {
    throw new AiError("persistence_error", "Unable to load AI analytics.", {
      cause: error,
    });
  }

  const rows = data ?? [];
  const requests = sum(rows.map((row) => row.total_requests));
  const successful = sum(rows.map((row) => row.successful_requests));
  const failed = sum(rows.map((row) => row.failed_requests));
  const inputTokens = sum(rows.map((row) => row.input_tokens));
  const outputTokens = sum(rows.map((row) => row.output_tokens));
  const estimatedCostUsd = sum(
    rows.map((row) => Number(row.estimated_cost_usd)),
  );
  const totalLatencyMs = sum(rows.map((row) => row.total_latency_ms));
  const completedRequests = sum(rows.map((row) => row.completed_requests));

  const dailyMap = new Map<
    string,
    { requests: number; tokens: number; estimatedCostUsd: number }
  >();
  const providerMap = new Map<string, { requests: number; tokens: number }>();
  const featureMap = new Map<string, { requests: number; tokens: number }>();

  for (const row of rows) {
    const tokens = row.input_tokens + row.output_tokens;
    incrementDaily(
      dailyMap,
      row.usage_date,
      row.total_requests,
      tokens,
      Number(row.estimated_cost_usd),
    );
    incrementBreakdown(providerMap, row.provider, row.total_requests, tokens);
    incrementBreakdown(featureMap, row.feature, row.total_requests, tokens);
  }

  return {
    period: { from: query.from.toISOString(), to: query.to.toISOString() },
    totals: {
      requests,
      successful,
      failed,
      inputTokens,
      outputTokens,
      estimatedCostUsd,
      averageLatencyMs:
        completedRequests > 0
          ? Math.round(totalLatencyMs / completedRequests)
          : 0,
    },
    daily: [...dailyMap.entries()].map(([date, value]) => ({ date, ...value })),
    byProvider: [...providerMap.entries()]
      .map(([provider, value]) => ({ provider, ...value }))
      .sort((a, b) => b.requests - a.requests),
    byFeature: [...featureMap.entries()]
      .map(([feature, value]) => ({ feature, ...value }))
      .sort((a, b) => b.requests - a.requests),
  };
}

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

function incrementDaily(
  map: Map<
    string,
    { requests: number; tokens: number; estimatedCostUsd: number }
  >,
  key: string,
  requests: number,
  tokens: number,
  cost: number,
) {
  const current = map.get(key) ?? {
    requests: 0,
    tokens: 0,
    estimatedCostUsd: 0,
  };
  current.requests += requests;
  current.tokens += tokens;
  current.estimatedCostUsd += cost;
  map.set(key, current);
}

function incrementBreakdown(
  map: Map<string, { requests: number; tokens: number }>,
  key: string,
  requests: number,
  tokens: number,
) {
  const current = map.get(key) ?? { requests: 0, tokens: 0 };
  current.requests += requests;
  current.tokens += tokens;
  map.set(key, current);
}

function dateKey(value: Date): string {
  return value.toISOString().slice(0, 10);
}
