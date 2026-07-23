import { NextRequest } from "next/server";
import { getAiAnalytics } from "@/features/ai-analytics/server/analytics-service";
import { createAiRequestContext } from "@/features/ai/server/request-context";
import {
  aiErrorResponse,
  aiJsonResponse,
} from "@/features/ai/server/route-response";

export async function GET(request: NextRequest) {
  const context = await createAiRequestContext(request);
  if (!context.ok) {
    return aiJsonResponse(
      context.cookieResponse,
      { error: context.error },
      { status: context.status },
    );
  }

  const url = new URL(request.url);
  const to = url.searchParams.get("to") ?? new Date().toISOString();
  const from =
    url.searchParams.get("from") ??
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1_000).toISOString();

  try {
    const result = await getAiAnalytics(context.supabase, context.aiContext, {
      from: new Date(from),
      to: new Date(to),
    });
    return aiJsonResponse(context.cookieResponse, result);
  } catch (error) {
    return aiErrorResponse(context.cookieResponse, error);
  }
}
