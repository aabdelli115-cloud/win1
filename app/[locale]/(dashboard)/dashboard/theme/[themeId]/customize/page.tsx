import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import { ThemeCustomizer } from "@/features/theme/ui/customizer/theme-customizer";
import { getStoreThemeById } from "@/features/theme/lib/queries";
import { localeRedirect } from "@/shared/i18n/server-redirect";

type Props = {
  params: Promise<{ locale: string; themeId: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return { title: t("dashboard.themeCustomize") };
}

export default async function ThemeCustomizePage({ params }: Props) {
  const { locale, themeId } = await params;
  setRequestLocale(locale);

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    await localeRedirect("/login");
  }

  const store = await getMerchantStore(supabase, user!.id);
  if (!store) {
    await localeRedirect("/onboarding");
  }

  const theme = await getStoreThemeById(supabase, store!.id, themeId);
  if (!theme) notFound();

  return (
    <ThemeCustomizer
      themeId={theme.id}
      themeName={theme.name}
      storeId={store!.id}
      storeName={store!.name}
      initialConfig={theme.config}
    />
  );
}
