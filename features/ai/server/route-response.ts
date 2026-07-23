import "server-only";

import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { withAuthCookies } from "@/infrastructure/supabase/route-handler";
import { toAiError } from "../core/errors";

export function aiJsonResponse(
  cookieResponse: NextResponse,
  body: unknown,
  init?: ResponseInit,
) {
  return withAuthCookies(cookieResponse, NextResponse.json(body, init));
}

export function aiErrorResponse(cookieResponse: NextResponse, error: unknown) {
  if (error instanceof ZodError) {
    return aiJsonResponse(
      cookieResponse,
      {
        error: "invalid_request",
        fields: error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const aiError = toAiError(error);
  return aiJsonResponse(
    cookieResponse,
    { error: aiError.code, message: aiError.message },
    { status: aiError.status },
  );
}
