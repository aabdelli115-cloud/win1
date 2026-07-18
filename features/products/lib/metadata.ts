import type { Json } from "@/infrastructure/supabase/database.types";
import {
  EMPTY_PRODUCT_ORGANIZATION,
  type ProductOrganization,
} from "@/features/products/lib/catalog/types";
import {
  DEFAULT_LANDING_PRIMARY_COLOR,
  LANDING_PAGE_SECTIONS,
  LANDING_PAGE_TEMPLATES,
  type LandingPageSection,
  type LandingPageTemplate,
} from "@/features/products/lib/landing-page/constants";
import type {
  ProductDimensions,
  ProductFormValues,
  ProductLandingPage,
} from "@/features/products/lib/types";

export const EMPTY_LANDING_PAGE: ProductLandingPage = {
  enabled: false,
  template: "classic",
  primaryColor: DEFAULT_LANDING_PRIMARY_COLOR,
  ctaLabel: "",
  sections: ["hero", "features", "faq", "reviews"],
  faqEnabled: true,
  reviewsEnabled: true,
};

export const EMPTY_DIMENSIONS: ProductDimensions = {
  weightGrams: null,
  lengthCm: null,
  widthCm: null,
  heightCm: null,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function parseTemplate(value: unknown): LandingPageTemplate {
  if (
    typeof value === "string" &&
    LANDING_PAGE_TEMPLATES.includes(value as LandingPageTemplate)
  ) {
    return value as LandingPageTemplate;
  }
  return "classic";
}

function parseSections(value: unknown): LandingPageSection[] {
  if (!Array.isArray(value)) {
    return EMPTY_LANDING_PAGE.sections;
  }

  return value.filter(
    (item): item is LandingPageSection =>
      typeof item === "string" &&
      LANDING_PAGE_SECTIONS.includes(item as LandingPageSection),
  );
}

export function parseLandingPage(raw: unknown): ProductLandingPage {
  if (!isRecord(raw)) return { ...EMPTY_LANDING_PAGE };

  return {
    enabled: raw.enabled === true,
    template: parseTemplate(raw.template),
    primaryColor:
      typeof raw.primaryColor === "string" && raw.primaryColor
        ? raw.primaryColor
        : DEFAULT_LANDING_PRIMARY_COLOR,
    ctaLabel: typeof raw.ctaLabel === "string" ? raw.ctaLabel : "",
    sections: parseSections(raw.sections),
    faqEnabled: raw.faqEnabled !== false,
    reviewsEnabled: raw.reviewsEnabled !== false,
  };
}

export function parseDimensions(raw: unknown): ProductDimensions {
  if (!isRecord(raw)) return { ...EMPTY_DIMENSIONS };

  const num = (key: string) => {
    const v = raw[key];
    return typeof v === "number" && v >= 0 ? v : null;
  };

  return {
    weightGrams: num("weightGrams"),
    lengthCm: num("lengthCm"),
    widthCm: num("widthCm"),
    heightCm: num("heightCm"),
  };
}

export function parseOrganization(raw: unknown): ProductOrganization {
  if (!isRecord(raw)) return { ...EMPTY_PRODUCT_ORGANIZATION };

  const ids = (value: unknown) =>
    typeof value === "string" && value.length > 0 ? value : null;

  return {
    vendorId: ids(raw.vendorId),
    brandId: ids(raw.brandId),
    productTypeId: ids(raw.productTypeId),
    collectionIds: Array.isArray(raw.collectionIds)
      ? raw.collectionIds.filter((id): id is string => typeof id === "string")
      : [],
  };
}

export function parseProductMetadata(raw: Json): {
  landingPage: ProductLandingPage;
  dimensions: ProductDimensions;
  organization: ProductOrganization;
} {
  if (!isRecord(raw)) {
    return {
      landingPage: { ...EMPTY_LANDING_PAGE },
      dimensions: { ...EMPTY_DIMENSIONS },
      organization: { ...EMPTY_PRODUCT_ORGANIZATION },
    };
  }

  return {
    landingPage: parseLandingPage(raw.landingPage),
    dimensions: parseDimensions(raw.shipping),
    organization: parseOrganization(raw.organization),
  };
}

export function buildProductMetadata(values: ProductFormValues): Json {
  return {
    landingPage: values.landingPage,
    shipping: values.dimensions,
    organization: values.organization,
    ai: values.landingPage.enabled
      ? { landingPagePrepared: true }
      : undefined,
  };
}
