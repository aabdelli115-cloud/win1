import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Plus, Tag } from "lucide-react";
import { PageContainer } from "@/shared/ui/page-container";
import { PageHeader } from "@/shared/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { PageToolbar } from "@/features/dashboard/ui/page-toolbar";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return { title: t("dashboard.discounts") };
}

export default async function DiscountsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("dashboard");

  return (
    <PageContainer>
      <PageHeader
        title={t("discounts.title")}
        description={t("discounts.subtitle")}
        action={
          <Button type="button">
            <Plus className="size-4" aria-hidden />
            {t("discounts.createDiscount")}
          </Button>
        }
      />

      <PageToolbar
        searchPlaceholder={t("discounts.searchPlaceholder")}
        filterLabel={t("products.filter")}
      />

      <EmptyState
        icon={Tag}
        title={t("discounts.emptyTitle")}
        description={t("discounts.emptyDescription")}
        action={{ label: t("discounts.emptyAction") }}
      />
    </PageContainer>
  );
}
