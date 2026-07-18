import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Mail, Megaphone, Search, Tag } from "lucide-react";
import { PageContainer } from "@/shared/ui/page-container";
import { PageHeader } from "@/shared/ui/page-header";
import { MarketingHubCard } from "@/features/dashboard/ui/marketing-hub-card";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return { title: t("dashboard.marketing") };
}

export default async function MarketingPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("dashboard");

  return (
    <PageContainer>
      <PageHeader
        title={t("marketing.title")}
        description={t("marketing.subtitle")}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <MarketingHubCard
          title={t("marketing.discounts.title")}
          description={t("marketing.discounts.description")}
          href="/dashboard/discounts"
          icon={Tag}
        />
        <MarketingHubCard
          title={t("marketing.seo.title")}
          description={t("marketing.seo.description")}
          icon={Search}
          comingSoon
          comingSoonLabel={t("comingSoon")}
        />
        <MarketingHubCard
          title={t("marketing.campaigns.title")}
          description={t("marketing.campaigns.description")}
          icon={Mail}
          comingSoon
          comingSoonLabel={t("comingSoon")}
        />
      </div>

      <div className="rounded-2xl border border-dashed bg-muted/20 p-8 text-center">
        <Megaphone className="mx-auto size-10 text-primary/60" aria-hidden />
        <p className="mt-4 text-sm text-muted-foreground">
          {t("marketing.subtitle")}
        </p>
      </div>
    </PageContainer>
  );
}
