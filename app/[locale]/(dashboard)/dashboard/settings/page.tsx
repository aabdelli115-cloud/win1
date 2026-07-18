import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageContainer } from "@/shared/ui/page-container";
import { PageHeader } from "@/shared/ui/page-header";
import { Button } from "@/components/ui/button";
import { SettingsSection } from "@/features/dashboard/ui/settings-section";
import { SettingsField } from "@/features/dashboard/ui/settings-field";
import { Label } from "@/components/ui/label";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return { title: t("dashboard.storeSettings") };
}

function ToggleRow({
  id,
  label,
  description,
}: {
  id: string;
  label: string;
  description: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-border/60 bg-muted/20 p-4">
      <div className="space-y-1">
        <Label htmlFor={id} className="text-sm font-medium">
          {label}
        </Label>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <div
        id={id}
        role="switch"
        aria-checked="false"
        aria-label={label}
        className="relative h-6 w-11 shrink-0 cursor-default rounded-full bg-muted"
      >
        <span className="absolute top-0.5 start-0.5 size-5 rounded-full bg-background shadow-soft transition-transform" />
      </div>
    </div>
  );
}

export default async function StoreSettingsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("dashboard");

  return (
    <PageContainer>
      <PageHeader
        title={t("storeSettings.title")}
        description={t("storeSettings.subtitle")}
        action={
          <Button type="button">{t("storeSettings.save")}</Button>
        }
      />

      <div className="space-y-6">
        <SettingsSection title={t("storeSettings.sections.general")}>
          <div className="grid gap-4 sm:grid-cols-2">
            <SettingsField
              id="store-name"
              label={t("storeSettings.general.storeName")}
              placeholder={t("storeSettings.general.storeNamePlaceholder")}
            />
            <SettingsField
              id="store-slug"
              label={t("storeSettings.general.storeSlug")}
              placeholder="my-store.winmax.dz"
            />
            <SettingsField
              id="contact-email"
              label={t("storeSettings.general.contactEmail")}
              placeholder={t("storeSettings.general.contactEmailPlaceholder")}
              type="email"
            />
            <SettingsField
              id="contact-phone"
              label={t("storeSettings.general.contactPhone")}
              placeholder={t("storeSettings.general.contactPhonePlaceholder")}
              type="tel"
            />
            <SettingsField
              id="wilaya"
              label={t("storeSettings.general.wilaya")}
              placeholder={t("storeSettings.general.wilayaPlaceholder")}
            />
          </div>
        </SettingsSection>

        <SettingsSection title={t("storeSettings.sections.payments")}>
          <div className="space-y-3">
            <ToggleRow
              id="cod"
              label={t("storeSettings.payments.cod")}
              description={t("storeSettings.payments.codDescription")}
            />
            <ToggleRow
              id="bank-transfer"
              label={t("storeSettings.payments.bankTransfer")}
              description={t("storeSettings.payments.bankTransferDescription")}
            />
          </div>
        </SettingsSection>

        <SettingsSection title={t("storeSettings.sections.shipping")}>
          <div className="space-y-3">
            <ToggleRow
              id="flat-rate"
              label={t("storeSettings.shipping.flatRate")}
              description={t("storeSettings.shipping.flatRateDescription")}
            />
            <ToggleRow
              id="free-shipping"
              label={t("storeSettings.shipping.freeShipping")}
              description={t("storeSettings.shipping.freeShippingDescription")}
            />
          </div>
        </SettingsSection>
      </div>
    </PageContainer>
  );
}
