import type { Database } from "@/infrastructure/supabase/database.types";
import {
  DATE_FORMATS,
  STORE_COUNTRIES,
  STORE_CURRENCIES,
  STORE_LANGUAGES,
  STORE_TIMEZONES,
} from "@/features/settings/store/lib/constants";
import type { StoreSettingsFormValues } from "@/features/settings/store/lib/types";

type StoreRow = Database["public"]["Tables"]["stores"]["Row"];
type SettingsRow = Database["public"]["Tables"]["store_settings"]["Row"];

function asCurrency(value: string): StoreSettingsFormValues["currency"] {
  return STORE_CURRENCIES.includes(value as StoreSettingsFormValues["currency"])
    ? (value as StoreSettingsFormValues["currency"])
    : "DZD";
}

function asLanguage(value: string): StoreSettingsFormValues["language"] {
  return STORE_LANGUAGES.includes(value as StoreSettingsFormValues["language"])
    ? (value as StoreSettingsFormValues["language"])
    : "ar";
}

function asTimezone(value: string): StoreSettingsFormValues["timezone"] {
  return STORE_TIMEZONES.includes(value as StoreSettingsFormValues["timezone"])
    ? (value as StoreSettingsFormValues["timezone"])
    : "Africa/Algiers";
}

function asDateFormat(value: string): StoreSettingsFormValues["dateFormat"] {
  return DATE_FORMATS.includes(value as StoreSettingsFormValues["dateFormat"])
    ? (value as StoreSettingsFormValues["dateFormat"])
    : "dd/MM/yyyy";
}

function asCountry(value: string | null | undefined): StoreSettingsFormValues["country"] {
  const code = (value ?? "DZ").toUpperCase();
  return STORE_COUNTRIES.includes(code as StoreSettingsFormValues["country"])
    ? (code as StoreSettingsFormValues["country"])
    : "DZ";
}

function orEmpty(value: string | null | undefined): string {
  return value?.trim() ?? "";
}

export function mapStoreSettingsToForm(
  store: StoreRow,
  settings: SettingsRow | null,
): StoreSettingsFormValues {
  return {
    name: store.name,
    slug: store.slug,
    description: orEmpty(store.description),
    contactEmail: orEmpty(store.contact_email),
    contactPhone: orEmpty(store.contact_phone),
    logoUrl: orEmpty(store.logo_url),
    faviconUrl: orEmpty(settings?.favicon_url),
    coverImageUrl: orEmpty(settings?.cover_image_url),
    currency: asCurrency(store.currency),
    language: asLanguage(settings?.language ?? "ar"),
    timezone: asTimezone(store.timezone),
    dateFormat: asDateFormat(settings?.date_format ?? "dd/MM/yyyy"),
    companyName: orEmpty(settings?.company_name),
    taxNumber: orEmpty(settings?.tax_number),
    businessAddress: orEmpty(settings?.business_address ?? store.address),
    country: asCountry(settings?.country),
    city: orEmpty(settings?.city),
    postalCode: orEmpty(settings?.postal_code),
    facebookUrl: orEmpty(settings?.facebook_url),
    instagramUrl: orEmpty(settings?.instagram_url),
    tiktokUrl: orEmpty(settings?.tiktok_url),
    youtubeUrl: orEmpty(settings?.youtube_url),
    whatsappUrl: orEmpty(settings?.whatsapp_url),
    metaTitle: orEmpty(settings?.meta_title),
    metaDescription: orEmpty(settings?.meta_description),
    defaultSocialImageUrl: orEmpty(settings?.default_social_image_url),
  };
}

export function emptyStoreSettingsForm(): StoreSettingsFormValues {
  return mapStoreSettingsToForm(
    {
      id: "",
      owner_id: "",
      name: "",
      slug: "",
      description: null,
      logo_url: null,
      domain: null,
      theme: "default",
      status: "draft",
      contact_email: null,
      contact_phone: null,
      wilaya: null,
      address: null,
      currency: "DZD",
      timezone: "Africa/Algiers",
      category: null,
      personality: null,
      logo_preference: null,
      plan: "free",
      onboarding_step: 0,
      onboarding_completed: false,
      created_at: "",
      updated_at: "",
    },
    null,
  );
}
