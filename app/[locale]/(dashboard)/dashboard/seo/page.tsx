import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import { PageContainer } from "@/shared/ui/page-container";
import { getSeoDashboardData, SeoDashboardClient } from "@/features/seo";
import { localeRedirect } from "@/shared/i18n/server-redirect";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return { title: t("dashboard.seo") };
}

export default async function SeoDashboardPage({ params }: Props) {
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

  const data = await getSeoDashboardData(supabase, store!.id);

  if (!data) {
    await localeRedirect("/onboarding");
  }

  return (
    <PageContainer>
      <SeoDashboardClient data={data!} />
    </PageContainer>
  );
}
