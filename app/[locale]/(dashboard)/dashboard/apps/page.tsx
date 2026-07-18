import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { MessageSquare, Puzzle, Truck } from "lucide-react";
import { PageContainer } from "@/shared/ui/page-container";
import { PageHeader } from "@/shared/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { AppCard } from "@/features/dashboard/ui/app-card";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return { title: t("dashboard.apps") };
}

export default async function AppsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("dashboard");

  return (
    <PageContainer>
      <PageHeader
        title={t("apps.title")}
        description={t("apps.subtitle")}
        action={
          <Button variant="outline" type="button">
            {t("apps.browse")}
          </Button>
        }
      />

      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-muted-foreground">
          {t("apps.installed")}
        </h2>
        <EmptyState
          icon={Puzzle}
          title={t("apps.emptyTitle")}
          description={t("apps.emptyDescription")}
          action={{ label: t("apps.emptyAction") }}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-muted-foreground">
          {t("apps.available")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AppCard
            name={t("apps.items.shipping.name")}
            description={t("apps.items.shipping.description")}
            installLabel={t("apps.install")}
            icon={Truck}
          />
          <AppCard
            name={t("apps.items.sms.name")}
            description={t("apps.items.sms.description")}
            installLabel={t("apps.install")}
            icon={MessageSquare}
          />
          <AppCard
            name={t("apps.items.reviews.name")}
            description={t("apps.items.reviews.description")}
            installLabel={t("apps.install")}
            icon={MessageSquare}
          />
        </div>
      </section>
    </PageContainer>
  );
}
