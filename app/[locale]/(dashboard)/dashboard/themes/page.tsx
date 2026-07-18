import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageContainer } from "@/shared/ui/page-container";
import { PageHeader } from "@/shared/ui/page-header";
import { ThemeCard } from "@/features/dashboard/ui/theme-card";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return { title: t("dashboard.themes") };
}

export default async function ThemesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("dashboard");

  return (
    <PageContainer>
      <PageHeader
        title={t("themes.title")}
        description={t("themes.subtitle")}
      />

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        <ThemeCard
          name={t("themes.items.default.name")}
          description={t("themes.items.default.description")}
          freeLabel={t("themes.free")}
          activeLabel={t("themes.active")}
          customizeLabel={t("themes.customize")}
          previewLabel={t("themes.preview")}
          isActive
          gradient="from-primary/25 via-accent/15 to-primary/10"
        />
        <ThemeCard
          name={t("themes.items.minimal.name")}
          description={t("themes.items.minimal.description")}
          freeLabel={t("themes.free")}
          customizeLabel={t("themes.customize")}
          previewLabel={t("themes.preview")}
          gradient="from-muted via-background to-muted/50"
        />
        <ThemeCard
          name={t("themes.items.bold.name")}
          description={t("themes.items.bold.description")}
          freeLabel={t("themes.free")}
          customizeLabel={t("themes.customize")}
          previewLabel={t("themes.preview")}
          gradient="from-secondary/30 via-primary/20 to-accent/20"
        />
      </div>
    </PageContainer>
  );
}
