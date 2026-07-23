import { NextRequest } from "next/server";
import { listAiProviders } from "@/features/ai/core/provider-registry";
import { createAiRequestContext } from "@/features/ai/server/request-context";
import { aiJsonResponse } from "@/features/ai/server/route-response";

export async function GET(request: NextRequest) {
  const context = await createAiRequestContext(request);
  if (!context.ok) {
    return aiJsonResponse(
      context.cookieResponse,
      { error: context.error },
      { status: context.status },
    );
  }

  return aiJsonResponse(context.cookieResponse, {
    providers: listAiProviders(),
  });
}
