import "server-only";

import type { Json } from "@/infrastructure/supabase/database.types";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";

export type OwnedStoreContext =
  | {
      supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>;
      store: NonNullable<Awaited<ReturnType<typeof getMerchantStore>>>;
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

  return { supabase, store };
}

export function revalidateIntegrationsPaths() {
  revalidatePath("/dashboard/integrations");
  revalidatePath("/[locale]/dashboard/integrations", "page");
  revalidatePath("/dashboard/integrations/webhooks");
  revalidatePath("/[locale]/dashboard/integrations/webhooks", "page");
  revalidatePath("/dashboard/integrations/api-keys");
  revalidatePath("/[locale]/dashboard/integrations/api-keys", "page");
  revalidatePath("/dashboard/integrations/sync");
  revalidatePath("/[locale]/dashboard/integrations/sync", "page");
  revalidatePath("/dashboard/integrations/logs");
  revalidatePath("/[locale]/dashboard/integrations/logs", "page");
}

export async function writeIntegrationLog(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  params: {
    storeId: string;
    integrationId?: string | null;
    logType: "connection" | "sync" | "error" | "api" | "webhook";
    level: "info" | "warn" | "error";
    message: string;
    metadata?: Record<string, unknown>;
  },
) {
  await supabase.from("integration_logs").insert({
    store_id: params.storeId,
    integration_id: params.integrationId ?? null,
    log_type: params.logType,
    level: params.level,
    message: params.message,
    metadata: (params.metadata ?? {}) as Json,
  });
}
