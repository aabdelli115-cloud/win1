import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import { PageContainer } from "@/shared/ui/page-container";
import {
  WebhooksClient,
  listWebhooks,
  listFailedWebhookDeliveries,
} from "@/features/integrations";
import { localeRedirect } from "@/shared/i18n/server-redirect";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return { title: t("dashboard.integrationsWebhooks") };
}

export default async function WebhooksPage({ params }: Props) {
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

  const [webhooks, failedDeliveries] = await Promise.all([
    listWebhooks(supabase, store!.id),
    listFailedWebhookDeliveries(supabase, store!.id),
  ]);

  return (
    <PageContainer>
      <WebhooksClient webhooks={webhooks} failedDeliveries={failedDeliveries} />
    </PageContainer>
  );
}
