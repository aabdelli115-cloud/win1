import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import { PageContainer } from "@/shared/ui/page-container";
import { PageHeader } from "@/shared/ui/page-header";
import { localeRedirect } from "@/shared/i18n/server-redirect";
import { AppDetailClient, getMarketplaceAppBySlug } from "@/features/apps";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return { title: `${slug} — ${t("dashboard.apps")}` };
}

export default async function AppDetailPage({ params }: Props) {
  const { locale, slug } = await params;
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

  const app = await getMarketplaceAppBySlug(supabase, store!.id, slug);

  if (!app) {
    notFound();
  }

  const t = await getTranslations("apps");

  return (
    <PageContainer>
      <PageHeader title={app.name} description={t("detail.pageSubtitle")} />
      <AppDetailClient app={app} />
    </PageContainer>
  );
}
