import "server-only";

import type { Json } from "@/infrastructure/supabase/database.types";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";

export type OwnedStoreContext =
  | {
      supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>;
      store: NonNullable<Awaited<ReturnType<typeof getMerchantStore>>>;
      userId: string;
    }
  | { error: "auth_required" | "store_not_found" };

export async function getOwnedStoreContext(): Promise<OwnedStoreContext> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "auth_required" };
  }

  const store = await getMerchantStore(supabase, user.id);

  if (!store) {
    return { error: "store_not_found" };
  }

  return { supabase, store, userId: user.id };
}

export async function writeAppLog(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  params: {
    storeId: string;
    installationId?: string | null;
    logType:
      | "install"
      | "uninstall"
      | "config"
      | "oauth"
      | "webhook"
      | "permission"
      | "error"
      | "audit";
    message: string;
    metadata?: Record<string, unknown>;
  },
) {
  await supabase.from("store_app_logs").insert({
    store_id: params.storeId,
    installation_id: params.installationId ?? null,
    log_type: params.logType,
    message: params.message,
    metadata: (params.metadata ?? {}) as Json,
  });
}
