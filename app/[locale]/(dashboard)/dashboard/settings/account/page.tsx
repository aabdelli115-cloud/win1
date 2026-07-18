import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageContainer } from "@/shared/ui/page-container";
import { PageHeader } from "@/shared/ui/page-header";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { SettingsSection } from "@/features/dashboard/ui/settings-section";
import { SettingsField } from "@/features/dashboard/ui/settings-field";
import { Label } from "@/components/ui/label";
import { SignOutButton } from "@/features/auth";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return { title: t("dashboard.accountSettings") };
}

export default async function AccountSettingsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("dashboard");

  return (
    <PageContainer>
      <PageHeader
        title={t("accountSettings.title")}
        description={t("accountSettings.subtitle")}
        action={
          <Button type="button">{t("accountSettings.save")}</Button>
        }
      />

      <div className="space-y-6">
        <SettingsSection title={t("accountSettings.sections.profile")}>
          <div className="grid gap-4 sm:grid-cols-2">
            <SettingsField
              id="full-name"
              label={t("accountSettings.profile.fullName")}
              placeholder={t("accountSettings.profile.fullNamePlaceholder")}
            />
            <SettingsField
              id="email"
              label={t("accountSettings.profile.email")}
              placeholder={t("accountSettings.profile.emailPlaceholder")}
              type="email"
            />
            <SettingsField
              id="phone"
              label={t("accountSettings.profile.phone")}
              placeholder={t("accountSettings.profile.phonePlaceholder")}
              type="tel"
            />
          </div>
        </SettingsSection>

        <SettingsSection title={t("accountSettings.sections.security")}>
          <div className="grid gap-4 sm:grid-cols-2">
            <SettingsField
              id="current-password"
              label={t("accountSettings.security.currentPassword")}
              type="password"
            />
            <div className="hidden sm:block" />
            <SettingsField
              id="new-password"
              label={t("accountSettings.security.newPassword")}
              type="password"
            />
            <SettingsField
              id="confirm-password"
              label={t("accountSettings.security.confirmPassword")}
              type="password"
            />
          </div>
          <Button variant="outline" type="button" className="mt-2">
            {t("accountSettings.security.changePassword")}
          </Button>
          <SignOutButton className="mt-4" />
        </SettingsSection>

        <SettingsSection title={t("accountSettings.sections.preferences")}>
          <div className="space-y-2">
            <Label>{t("accountSettings.preferences.language")}</Label>
            <p className="text-xs text-muted-foreground">
              {t("accountSettings.preferences.languageDescription")}
            </p>
            <LanguageSwitcher />
          </div>
        </SettingsSection>
      </div>
    </PageContainer>
  );
}
