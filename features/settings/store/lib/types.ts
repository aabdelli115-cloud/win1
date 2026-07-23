import type {
  StoreCountry,
  StoreCurrency,
  StoreDateFormat,
  StoreLanguage,
  StoreTimezone,
} from "@/features/settings/store/lib/constants";

export type StoreSettingsFormValues = {
  name: string;
  slug: string;
  description: string;
  contactEmail: string;
  contactPhone: string;
  logoUrl: string;
  faviconUrl: string;
  coverImageUrl: string;
  currency: StoreCurrency;
  language: StoreLanguage;
  timezone: StoreTimezone;
  dateFormat: StoreDateFormat;
  companyName: string;
  taxNumber: string;
  businessAddress: string;
  country: StoreCountry;
  city: string;
  postalCode: string;
  facebookUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
  youtubeUrl: string;
  whatsappUrl: string;
  metaTitle: string;
  metaDescription: string;
  defaultSocialImageUrl: string;
};

export type StoreSettingsPayload = {
  storeId: string;
  values: StoreSettingsFormValues;
};

export type StoreSettingsActionResult =
  | { success: true }
  | { success: false; error: string; fieldErrors?: Partial<Record<keyof StoreSettingsFormValues, string>> };

export type StoreSettingsData = {
  storeId: string;
  storeSlug: string;
  values: StoreSettingsFormValues;
};
