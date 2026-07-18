import { DashboardShell } from "@/features/dashboard/ui/dashboard-shell";

import { createSupabaseServerClient } from "@/infrastructure/supabase/server";

import { bootstrapMerchantAccount } from "@/infrastructure/auth/bootstrap-user";

import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";

import { localeRedirect } from "@/shared/i18n/server-redirect";

import { isSupabaseConfigured } from "@/shared/config/env";



export default async function DashboardLayout({

  children,

}: {

  children: React.ReactNode;

}) {

  if (!isSupabaseConfigured()) {

    return <DashboardShell>{children}</DashboardShell>;

  }



  const supabase = await createSupabaseServerClient();

  const {

    data: { user },

  } = await supabase.auth.getUser();



  if (!user) {

    await localeRedirect("/login");

    return null as never;

  }



  await bootstrapMerchantAccount(supabase, user);



  const store = await getMerchantStore(supabase, user.id);



  if (store && !store.onboarding_completed) {

    await localeRedirect("/onboarding");

    return null as never;

  }



  return <DashboardShell>{children}</DashboardShell>;

}

