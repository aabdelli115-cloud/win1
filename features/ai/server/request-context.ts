import "server-only";

import { NextRequest, NextResponse } from "next/server";
import { createSupabaseRouteHandlerClient } from "@/infrastructure/supabase/route-handler";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";

export async function createAiRequestContext(request: NextRequest) {
  const cookieResponse = NextResponse.next();
  const supabase = createSupabaseRouteHandlerClient(request, cookieResponse);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      ok: false as const,
      status: 401,
      error: "auth_required",
      cookieResponse,
    };
  }

  const store = await getMerchantStore(supabase, user.id);
  if (!store) {
    return {
      ok: false as const,
      status: 404,
      error: "store_not_found",
      cookieResponse,
    };
  }

  return {
    ok: true as const,
    supabase,
    store,
    user,
    aiContext: { storeId: store.id, userId: user.id },
    cookieResponse,
  };
}
