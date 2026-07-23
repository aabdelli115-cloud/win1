import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import { PageContainer } from "@/shared/ui/page-container";
import { localeRedirect } from "@/shared/i18n/server-redirect";
import {
  DeveloperDashboardClient,
  getDeveloperProfile,
  listDeveloperApps,
} from "@/features/apps";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return { title: t("dashboard.appsDeveloper") };
}

export default async function DeveloperPage({ params }: Props) {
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

  const developer = await getDeveloperProfile(supabase, user!.id);
  const apps = developer ? await listDeveloperApps(supabase, developer.id) : [];

  return (
    <PageContainer>
      <DeveloperDashboardClient
        developer={
          developer
            ? {
                id: developer.id,
                companyName: developer.company_name,
                slug: developer.slug,
                verified: developer.verified,
              }
            : null
        }
        apps={apps}
      />
    </PageContainer>
  );
}
