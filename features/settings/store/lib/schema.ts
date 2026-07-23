import { z } from "zod";
import { isValidStoreSlug } from "@/infrastructure/store/slug";
import {
  DATE_FORMATS,
  STORE_COUNTRIES,
  STORE_CURRENCIES,
  STORE_LANGUAGES,
  STORE_TIMEZONES,
} from "@/features/settings/store/lib/constants";
import type { StoreSettingsFormValues } from "@/features/settings/store/lib/types";

const optionalEmail = z
  .string()
  .trim()
  .refine((value) => value === "" || z.email().safeParse(value).success, {
    message: "email_invalid",
  });

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (value) => {
      if (value === "") return true;
      try {
        const parsed = new URL(value);
        return ["http:", "https:"].includes(parsed.protocol);
      } catch {
        return false;
      }
    },
    { message: "url_invalid" },
  );

const optionalHttpUrl = optionalUrl;

export const storeSettingsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "name_required")
    .max(120, "name_too_long"),
  slug: z
    .string()
    .trim()
    .refine((value) => isValidStoreSlug(value), { message: "slug_invalid" }),
  description: z.string().trim().max(2000, "description_too_long"),
  contactEmail: optionalEmail,
  contactPhone: z.string().trim().max(40, "phone_too_long"),
  logoUrl: optionalHttpUrl,
  faviconUrl: optionalHttpUrl,
  coverImageUrl: optionalHttpUrl,
  currency: z.enum(STORE_CURRENCIES, { message: "currency_invalid" }),
  language: z.enum(STORE_LANGUAGES, { message: "language_invalid" }),
  timezone: z.enum(STORE_TIMEZONES, { message: "timezone_invalid" }),
  dateFormat: z.enum(DATE_FORMATS, { message: "date_format_invalid" }),
  companyName: z.string().trim().max(160, "company_name_too_long"),
  taxNumber: z.string().trim().max(64, "tax_number_too_long"),
  businessAddress: z.string().trim().max(500, "address_too_long"),
  country: z.enum(STORE_COUNTRIES, { message: "country_invalid" }),
  city: z.string().trim().max(120, "city_too_long"),
  postalCode: z.string().trim().max(20, "postal_code_too_long"),
  facebookUrl: optionalUrl,
  instagramUrl: optionalUrl,
  tiktokUrl: optionalUrl,
  youtubeUrl: optionalUrl,
  whatsappUrl: optionalUrl,
  metaTitle: z.string().trim().max(70, "meta_title_too_long"),
  metaDescription: z.string().trim().max(320, "meta_description_too_long"),
  defaultSocialImageUrl: optionalHttpUrl,
}) satisfies z.ZodType<StoreSettingsFormValues>;

export function parseStoreSettingsForm(values: StoreSettingsFormValues):
  | { success: true; data: StoreSettingsFormValues }
  | {
      success: false;
      error: string;
      fieldErrors: Partial<Record<keyof StoreSettingsFormValues, string>>;
    } {
  const result = storeSettingsSchema.safeParse(values);

  if (result.success) {
    return { success: true, data: result.data };
  }

  const fieldErrors: Partial<Record<keyof StoreSettingsFormValues, string>> = {};

  for (const issue of result.error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !(key in fieldErrors)) {
      fieldErrors[key as keyof StoreSettingsFormValues] = issue.message;
    }
  }

  return {
    success: false,
    error: "validation_failed",
    fieldErrors,
  };
}
