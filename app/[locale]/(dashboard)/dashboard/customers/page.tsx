import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Users } from "lucide-react";
import { PageContainer } from "@/shared/ui/page-container";
import { PageHeader } from "@/shared/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { PageToolbar } from "@/features/dashboard/ui/page-toolbar";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return { title: t("dashboard.customers") };
}

export default async function CustomersPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("dashboard");

  return (
    <PageContainer>
      <PageHeader
        title={t("customers.title")}
        description={t("customers.subtitle")}
      />

      <PageToolbar
        searchPlaceholder={t("customers.searchPlaceholder")}
        filterLabel={t("customers.filter")}
        exportLabel={t("customers.export")}
      />

      <EmptyState
        icon={Users}
        title={t("customers.emptyTitle")}
        description={t("customers.emptyDescription")}
        action={{ label: t("customers.emptyAction") }}
      />
    </PageContainer>
  );
}
