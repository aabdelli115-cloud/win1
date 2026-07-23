"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { AlertCircle, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/shared/ui/page-header";
import { SettingsSection } from "@/features/dashboard/ui/settings-section";
import { saveStoreSettingsAction } from "@/features/settings/store/actions/store-settings-actions";
import {
  AUTOSAVE_DEBOUNCE_MS,
  DATE_FORMATS,
  STORE_COUNTRIES,
  STORE_CURRENCIES,
  STORE_LANGUAGES,
  STORE_TIMEZONES,
} from "@/features/settings/store/lib/constants";
import { storeSettingsErrorMessage } from "@/features/settings/store/lib/error-message";
import type { StoreSettingsFormValues } from "@/features/settings/store/lib/types";
import {
  SettingsFormField,
  SettingsSelectField,
} from "@/features/settings/store/ui/settings-form-field";
import { StoreImageField } from "@/features/settings/store/ui/store-image-field";
import { slugifyStoreName } from "@/infrastructure/store/slug";

type SaveState = "idle" | "dirty" | "saving" | "saved" | "error";

type StoreSettingsClientProps = {
  storeId: string;
  storeSlug: string;
  initialValues: StoreSettingsFormValues;
};

export function StoreSettingsClient({
  storeId,
  storeSlug,
  initialValues,
}: StoreSettingsClientProps) {
  const t = useTranslations("settingsStore");
  const [values, setValues] = useState(initialValues);
  const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify(initialValues));
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof StoreSettingsFormValues, string>>
  >({});
  const slugTouched = useRef(false);
  const autosaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isDirty = useMemo(
    () => JSON.stringify(values) !== savedSnapshot,
    [values, savedSnapshot],
  );

  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      if (!isDirty) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  const resolveFieldError = useCallback(
    (key: keyof StoreSettingsFormValues) => {
      const code = fieldErrors[key];
      return code ? storeSettingsErrorMessage(t, code) : undefined;
    },
    [fieldErrors, t],
  );

  const onChange = useCallback((patch: Partial<StoreSettingsFormValues>) => {
    setValues((prev) => {
      const next = { ...prev, ...patch };
      if (patch.name !== undefined && !slugTouched.current) {
        const generated = slugifyStoreName(patch.name);
        if (generated) next.slug = generated;
      }
      if (patch.slug !== undefined) {
        slugTouched.current = true;
      }
      return next;
    });
    setFieldErrors((prev) => {
      const next = { ...prev };
      for (const key of Object.keys(patch) as Array<keyof StoreSettingsFormValues>) {
        delete next[key];
      }
      return next;
    });
    setSaveState("dirty");
  }, []);

  const persist = useCallback(
    async (opts?: { silent?: boolean }) => {
      setSaveState("saving");

      const result = await saveStoreSettingsAction(values);

      if (!result.success) {
        setSaveState("error");
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors);
        }
        toast.error(storeSettingsErrorMessage(t, result.error));
        return false;
      }

      setSavedSnapshot(JSON.stringify(values));
      setSaveState("saved");
      setFieldErrors({});
      toast.success(t("toasts.saved"), { id: "store-settings-save" });

      return true;
    },
    [t, values],
  );

  useEffect(() => {
    if (!isDirty) return;

    if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    autosaveTimer.current = setTimeout(() => {
      void persist({ silent: true });
    }, AUTOSAVE_DEBOUNCE_MS);

    return () => {
      if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    };
  }, [isDirty, persist, t, values]);

  const languageOptions = STORE_LANGUAGES.map((code) => ({
    value: code,
    label: t(`localization.languages.${code}`),
  }));

  const currencyOptions = STORE_CURRENCIES.map((code) => ({
    value: code,
    label: t(`localization.currencies.${code}`),
  }));

  const timezoneOptions = STORE_TIMEZONES.map((zone) => ({
    value: zone,
    label: t(`localization.timezones.${zone}` as Parameters<typeof t>[0]),
  }));

  const dateFormatOptions = DATE_FORMATS.map((format) => ({
    value: format,
    label: format,
  }));

  const countryOptions = STORE_COUNTRIES.map((code) => ({
    value: code,
    label: t(`business.countries.${code}`),
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("title")}
        description={t("subtitle")}
        action={<SaveIndicator state={isDirty ? saveState : "saved"} />}
      />

      <SettingsSection title={t("sections.general")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <SettingsFormField
            id="store-name"
            label={t("general.storeName")}
            placeholder={t("general.storeNamePlaceholder")}
            value={values.name}
            onChange={(value) => onChange({ name: value })}
            error={resolveFieldError("name")}
            disabled={saveState === "saving"}
          />
          <SettingsFormField
            id="store-slug"
            label={t("general.storeSlug")}
            placeholder={t("general.storeSlugPlaceholder")}
            description={t("general.storeSlugHint", { slug: values.slug || storeSlug })}
            value={values.slug}
            onChange={(value) => onChange({ slug: value.toLowerCase() })}
            error={resolveFieldError("slug")}
            disabled={saveState === "saving"}
            dir="ltr"
          />
          <div className="sm:col-span-2">
            <SettingsFormField
              id="store-description"
              label={t("general.storeDescription")}
              placeholder={t("general.storeDescriptionPlaceholder")}
              value={values.description}
              onChange={(value) => onChange({ description: value })}
              error={resolveFieldError("description")}
              disabled={saveState === "saving"}
              multiline
              rows={3}
            />
          </div>
          <SettingsFormField
            id="support-email"
            label={t("general.supportEmail")}
            placeholder={t("general.supportEmailPlaceholder")}
            type="email"
            value={values.contactEmail}
            onChange={(value) => onChange({ contactEmail: value })}
            error={resolveFieldError("contactEmail")}
            disabled={saveState === "saving"}
            dir="ltr"
          />
          <SettingsFormField
            id="support-phone"
            label={t("general.supportPhone")}
            placeholder={t("general.supportPhonePlaceholder")}
            type="tel"
            value={values.contactPhone}
            onChange={(value) => onChange({ contactPhone: value })}
            error={resolveFieldError("contactPhone")}
            disabled={saveState === "saving"}
            inputMode="tel"
          />
        </div>
      </SettingsSection>

      <SettingsSection
        title={t("sections.branding")}
        description={t("branding.description")}
      >
        <div className="grid gap-6 lg:grid-cols-3">
          <StoreImageField
            id="store-logo"
            label={t("branding.logo")}
            description={t("branding.logoDescription")}
            storeId={storeId}
            kind="logo"
            value={values.logoUrl}
            onChange={(logoUrl) => onChange({ logoUrl })}
            disabled={saveState === "saving"}
          />
          <StoreImageField
            id="store-favicon"
            label={t("branding.favicon")}
            description={t("branding.faviconDescription")}
            storeId={storeId}
            kind="favicon"
            value={values.faviconUrl}
            onChange={(faviconUrl) => onChange({ faviconUrl })}
            disabled={saveState === "saving"}
            aspect="square"
          />
          <div className="lg:col-span-1">
            <StoreImageField
              id="store-cover"
              label={t("branding.coverImage")}
              description={t("branding.coverDescription")}
              storeId={storeId}
              kind="cover"
              value={values.coverImageUrl}
              onChange={(coverImageUrl) => onChange({ coverImageUrl })}
              disabled={saveState === "saving"}
              aspect="wide"
            />
          </div>
        </div>
      </SettingsSection>

      <SettingsSection title={t("sections.localization")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <SettingsSelectField
            id="store-currency"
            label={t("localization.currency")}
            value={values.currency}
            onChange={(currency) =>
              onChange({ currency: currency as StoreSettingsFormValues["currency"] })
            }
            options={currencyOptions}
            error={resolveFieldError("currency")}
            disabled={saveState === "saving"}
          />
          <SettingsSelectField
            id="store-language"
            label={t("localization.language")}
            value={values.language}
            onChange={(language) =>
              onChange({ language: language as StoreSettingsFormValues["language"] })
            }
            options={languageOptions}
            error={resolveFieldError("language")}
            disabled={saveState === "saving"}
          />
          <SettingsSelectField
            id="store-timezone"
            label={t("localization.timezone")}
            value={values.timezone}
            onChange={(timezone) =>
              onChange({ timezone: timezone as StoreSettingsFormValues["timezone"] })
            }
            options={timezoneOptions}
            error={resolveFieldError("timezone")}
            disabled={saveState === "saving"}
          />
          <SettingsSelectField
            id="store-date-format"
            label={t("localization.dateFormat")}
            value={values.dateFormat}
            onChange={(dateFormat) =>
              onChange({ dateFormat: dateFormat as StoreSettingsFormValues["dateFormat"] })
            }
            options={dateFormatOptions}
            error={resolveFieldError("dateFormat")}
            disabled={saveState === "saving"}
          />
        </div>
      </SettingsSection>

      <SettingsSection title={t("sections.business")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <SettingsFormField
            id="company-name"
            label={t("business.companyName")}
            placeholder={t("business.companyNamePlaceholder")}
            value={values.companyName}
            onChange={(value) => onChange({ companyName: value })}
            error={resolveFieldError("companyName")}
            disabled={saveState === "saving"}
          />
          <SettingsFormField
            id="tax-number"
            label={t("business.taxNumber")}
            placeholder={t("business.taxNumberPlaceholder")}
            value={values.taxNumber}
            onChange={(value) => onChange({ taxNumber: value })}
            error={resolveFieldError("taxNumber")}
            disabled={saveState === "saving"}
          />
          <div className="sm:col-span-2">
            <SettingsFormField
              id="business-address"
              label={t("business.address")}
              placeholder={t("business.addressPlaceholder")}
              value={values.businessAddress}
              onChange={(value) => onChange({ businessAddress: value })}
              error={resolveFieldError("businessAddress")}
              disabled={saveState === "saving"}
              multiline
              rows={2}
            />
          </div>
          <SettingsSelectField
            id="business-country"
            label={t("business.country")}
            value={values.country}
            onChange={(country) =>
              onChange({ country: country as StoreSettingsFormValues["country"] })
            }
            options={countryOptions}
            error={resolveFieldError("country")}
            disabled={saveState === "saving"}
          />
          <SettingsFormField
            id="business-city"
            label={t("business.city")}
            placeholder={t("business.cityPlaceholder")}
            value={values.city}
            onChange={(value) => onChange({ city: value })}
            error={resolveFieldError("city")}
            disabled={saveState === "saving"}
          />
          <SettingsFormField
            id="business-postal-code"
            label={t("business.postalCode")}
            placeholder={t("business.postalCodePlaceholder")}
            value={values.postalCode}
            onChange={(value) => onChange({ postalCode: value })}
            error={resolveFieldError("postalCode")}
            disabled={saveState === "saving"}
          />
        </div>
      </SettingsSection>

      <SettingsSection title={t("sections.social")}>
        <div className="grid gap-4 sm:grid-cols-2">
          {(
            [
              ["facebookUrl", "facebook", "social.facebookPlaceholder"],
              ["instagramUrl", "instagram", "social.instagramPlaceholder"],
              ["tiktokUrl", "tiktok", "social.tiktokPlaceholder"],
              ["youtubeUrl", "youtube", "social.youtubePlaceholder"],
              ["whatsappUrl", "whatsapp", "social.whatsappPlaceholder"],
            ] as const
          ).map(([field, labelKey, placeholderKey]) => (
            <SettingsFormField
              key={field}
              id={field}
              label={t(`social.${labelKey}`)}
              placeholder={t(placeholderKey)}
              value={values[field]}
              onChange={(value) => onChange({ [field]: value })}
              error={resolveFieldError(field)}
              disabled={saveState === "saving"}
              dir="ltr"
            />
          ))}
        </div>
      </SettingsSection>

      <SettingsSection title={t("sections.seo")}>
        <div className="grid gap-4">
          <SettingsFormField
            id="meta-title"
            label={t("seo.metaTitle")}
            placeholder={t("seo.metaTitlePlaceholder")}
            description={t("seo.metaTitleHint")}
            value={values.metaTitle}
            onChange={(value) => onChange({ metaTitle: value })}
            error={resolveFieldError("metaTitle")}
            disabled={saveState === "saving"}
          />
          <SettingsFormField
            id="meta-description"
            label={t("seo.metaDescription")}
            placeholder={t("seo.metaDescriptionPlaceholder")}
            description={t("seo.metaDescriptionHint")}
            value={values.metaDescription}
            onChange={(value) => onChange({ metaDescription: value })}
            error={resolveFieldError("metaDescription")}
            disabled={saveState === "saving"}
            multiline
            rows={3}
          />
          <StoreImageField
            id="default-social-image"
            label={t("seo.defaultSocialImage")}
            description={t("seo.defaultSocialImageDescription")}
            storeId={storeId}
            kind="social"
            value={values.defaultSocialImageUrl}
            onChange={(defaultSocialImageUrl) => onChange({ defaultSocialImageUrl })}
            disabled={saveState === "saving"}
            aspect="banner"
          />
        </div>
      </SettingsSection>
    </div>
  );
}

function SaveIndicator({ state }: { state: SaveState }) {
  const t = useTranslations("settingsStore");

  if (state === "saving") {
    return (
      <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" aria-hidden />
        {t("saveStatus.saving")}
      </span>
    );
  }

  if (state === "dirty") {
    return (
      <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
        <span className="size-2 rounded-full bg-amber-500" aria-hidden />
        {t("saveStatus.unsaved")}
      </span>
    );
  }

  if (state === "error") {
    return (
      <span className="inline-flex items-center gap-2 text-sm text-destructive">
        <AlertCircle className="size-4" aria-hidden />
        {t("saveStatus.error")}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
      <Check className="size-4 text-emerald-600" aria-hidden />
      {t("saveStatus.saved")}
    </span>
  );
}
