import type { ReactNode } from "react";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import { localeRedirect } from "@/shared/i18n/server-redirect";
import { AiShell } from "@/features/ai/ui/ai-shell";

export default async function AiLayout({ children }: { children: ReactNode }) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    await localeRedirect("/login");
    return null as never;
  }

  const store = await getMerchantStore(supabase, user.id);
  if (!store || !store.onboarding_completed) {
    await localeRedirect("/onboarding");
    return null as never;
  }

  return <AiShell>{children}</AiShell>;
}
