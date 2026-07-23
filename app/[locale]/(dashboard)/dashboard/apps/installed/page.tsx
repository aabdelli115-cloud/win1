import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import { PageContainer } from "@/shared/ui/page-container";
import { localeRedirect } from "@/shared/i18n/server-redirect";
import { InstalledAppsClient, listInstalledApps } from "@/features/apps";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return { title: t("dashboard.appsInstalled") };
}

export default async function InstalledAppsPage({ params }: Props) {
  const { locale } = await params;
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

  const apps = await listInstalledApps(supabase, store!.id);

  return (
    <PageContainer>
      <InstalledAppsClient apps={apps} />
    </PageContainer>
  );
}
