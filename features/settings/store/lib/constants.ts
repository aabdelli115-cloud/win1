export const AUTOSAVE_DEBOUNCE_MS = 1200;

export const STORE_CURRENCIES = ["DZD", "EUR", "USD", "MAD", "TND"] as const;

export type StoreCurrency = (typeof STORE_CURRENCIES)[number];

export const STORE_LANGUAGES = ["ar", "fr", "en"] as const;

export type StoreLanguage = (typeof STORE_LANGUAGES)[number];

export const DATE_FORMATS = ["dd/MM/yyyy", "MM/dd/yyyy", "yyyy-MM-dd"] as const;

export type StoreDateFormat = (typeof DATE_FORMATS)[number];

export const STORE_TIMEZONES = [
  "Africa/Algiers",
  "Africa/Casablanca",
  "Africa/Tunis",
  "Europe/Paris",
  "Europe/London",
  "UTC",
] as const;

export type StoreTimezone = (typeof STORE_TIMEZONES)[number];

export const STORE_COUNTRIES = [
  "DZ",
  "MA",
  "TN",
  "FR",
  "US",
  "GB",
] as const;

export type StoreCountry = (typeof STORE_COUNTRIES)[number];

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export const ACCEPTED_STORE_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

export const ACCEPTED_FAVICON_TYPES = [
  ...ACCEPTED_STORE_IMAGE_TYPES,
  "image/x-icon",
  "image/vnd.microsoft.icon",
] as const;

export const STORE_ASSET_KINDS = ["logo", "favicon", "cover", "social"] as const;

export type StoreAssetKind = (typeof STORE_ASSET_KINDS)[number];
