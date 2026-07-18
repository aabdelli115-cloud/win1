import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { OnboardingExperience } from "@/features/onboarding/ui/onboarding-experience";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { bootstrapMerchantAccount } from "@/infrastructure/auth/bootstrap-user";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import { localeRedirect } from "@/shared/i18n/server-redirect";
import { isSupabaseConfigured } from "@/shared/config/env";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "onboarding" });
  return {
    title: t("meta.title"),
    description: t("meta.description"),
  };
}

export default async function OnboardingPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  if (!isSupabaseConfigured()) {
    await localeRedirect("/login");
    return null as never;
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

  if (!store) {
    await localeRedirect("/login");
    return null as never;
  }

  if (store.onboarding_completed) {
    await localeRedirect("/dashboard");
    return null as never;
  }

  return (
    <OnboardingExperience
      initialStore={{
        id: store.id,
        name: store.name,
        slug: store.slug,
        plan: store.plan,
        category: store.category,
        personality: store.personality,
        logoPreference: store.logo_preference,
        onboardingStep: store.onboarding_step,
        onboardingCompleted: store.onboarding_completed,
      }}
    />
  );
}
