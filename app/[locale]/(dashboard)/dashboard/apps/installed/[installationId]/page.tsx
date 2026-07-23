import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import { PageContainer } from "@/shared/ui/page-container";
import { localeRedirect } from "@/shared/i18n/server-redirect";
import { AppSettingsClient, getInstalledAppDetail } from "@/features/apps";

type Props = {
  params: Promise<{ locale: string; installationId: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return { title: t("dashboard.appsSettings") };
}

export default async function AppSettingsPage({ params }: Props) {
  const { locale, installationId } = await params;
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

  const app = await getInstalledAppDetail(supabase, store!.id, installationId);

  if (!app) {
    notFound();
  }

  return (
    <PageContainer>
      <AppSettingsClient app={app} />
    </PageContainer>
  );
}
