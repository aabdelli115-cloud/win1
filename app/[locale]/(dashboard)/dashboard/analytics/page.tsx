import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  DollarSign,
  Eye,
  ShoppingCart,
  TrendingUp,
} from "lucide-react";
import { PageContainer } from "@/shared/ui/page-container";
import { PageHeader } from "@/shared/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartPlaceholder } from "@/features/dashboard/ui/chart-placeholder";
import { StatsGrid } from "@/features/dashboard/ui/stats-grid";
import { Package } from "lucide-react";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return { title: t("dashboard.analytics") };
}

export default async function AnalyticsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("dashboard");

  return (
    <PageContainer>
      <PageHeader
        title={t("analytics.title")}
        description={t("analytics.subtitle")}
      />

      <StatsGrid
        items={[
          { label: t("analytics.stats.revenue"), icon: DollarSign },
          { label: t("analytics.stats.orders"), icon: ShoppingCart },
          { label: t("analytics.stats.visitors"), icon: Eye },
          { label: t("analytics.stats.conversion"), icon: TrendingUp },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartPlaceholder
          title={t("analytics.charts.revenue")}
          emptyTitle={t("analytics.charts.emptyTitle")}
          emptyDescription={t("analytics.charts.emptyDescription")}
        />
        <ChartPlaceholder
          title={t("analytics.charts.orders")}
          emptyTitle={t("analytics.charts.emptyTitle")}
          emptyDescription={t("analytics.charts.emptyDescription")}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("analytics.topProducts.title")}</CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={Package}
            title={t("analytics.topProducts.emptyTitle")}
            description={t("analytics.topProducts.emptyDescription")}
            className="border-0 bg-muted/20 py-10"
          />
        </CardContent>
      </Card>
    </PageContainer>
  );
}
