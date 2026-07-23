import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import { PageContainer } from "@/shared/ui/page-container";
import { PageHeader } from "@/shared/ui/page-header";
import { ThemeManager } from "@/features/theme/ui/theme-manager";
import { ensureDefaultTheme, getStoreThemes } from "@/features/theme/lib/queries";
import { localeRedirect } from "@/shared/i18n/server-redirect";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return { title: t("dashboard.theme") };
}

export default async function ThemePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("themeBuilder");

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return await localeRedirect("/login");
  }

  const store = await getMerchantStore(supabase, user.id);
  if (!store) {
    return await localeRedirect("/onboarding");
  }

  await ensureDefaultTheme(supabase, store.id, store.theme);
  const themes = await getStoreThemes(supabase, store.id);

  return (
    <PageContainer>
      <PageHeader
        title={t("manager.title")}
        description={t("manager.subtitle")}
      />
      <ThemeManager themes={themes} storeSlug={store.slug} />
    </PageContainer>
  );
}
