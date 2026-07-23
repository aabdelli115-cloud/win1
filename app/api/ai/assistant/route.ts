import { NextRequest } from "next/server";
import { sendAssistantMessage } from "@/features/ai-assistant/server/assistant-service";
import { createAiRequestContext } from "@/features/ai/server/request-context";
import { assertAiRateLimit } from "@/features/ai/server/rate-limit";
import {
  aiErrorResponse,
  aiJsonResponse,
} from "@/features/ai/server/route-response";

export async function POST(request: NextRequest) {
  const context = await createAiRequestContext(request);
  if (!context.ok) {
    return aiJsonResponse(
      context.cookieResponse,
      { error: context.error },
      { status: context.status },
    );
  }

  try {
    await assertAiRateLimit(context.supabase, context.store.id, "assistant");
    const body = await request.json();
    const result = await sendAssistantMessage(
      context.supabase,
      context.aiContext,
      body,
    );
    return aiJsonResponse(context.cookieResponse, result);
  } catch (error) {
    return aiErrorResponse(context.cookieResponse, error);
  }
}
