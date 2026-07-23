import { NextRequest } from "next/server";
import { generateImages } from "@/features/ai-image/server/image-service";
import { createAiRequestContext } from "@/features/ai/server/request-context";
import { assertAiRateLimit } from "@/features/ai/server/rate-limit";
import {
  aiErrorResponse,
  aiJsonResponse,
} from "@/features/ai/server/route-response";

export const maxDuration = 120;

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
    await assertAiRateLimit(context.supabase, context.store.id, "image");
    const body = await request.json();
    const result = await generateImages(
      context.supabase,
      context.aiContext,
      body,
    );
    return aiJsonResponse(context.cookieResponse, result);
  } catch (error) {
    return aiErrorResponse(context.cookieResponse, error);
  }
}
