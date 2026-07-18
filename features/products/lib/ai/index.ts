/**
 * AI Product assistants — architecture stubs only.
 * Implementations will plug in here without changing editor UI contracts.
 */

import type { ProductFormValues } from "@/features/products/lib/types";

export type AiDescriptionRequest = {
  name: string;
  category?: string;
  brand?: string;
  shortDescription?: string;
  locale?: string;
};

export type AiSeoRequest = {
  name: string;
  description?: string;
  category?: string;
  locale?: string;
};

export type AiImageEnhanceRequest = {
  imageUrl: string;
  mode?: "upscale" | "background_remove" | "relight";
};

export type AiTranslationRequest = {
  values: Pick<
    ProductFormValues,
    "name" | "shortDescription" | "description" | "seoTitle" | "seoDescription"
  >;
  targetLocale: string;
};

export type AiAssistantId =
  | "product-description"
  | "product-seo"
  | "image-enhance"
  | "translation";

export type AiAssistantDescriptor = {
  id: AiAssistantId;
  enabled: boolean;
};

/** Registry of future AI capabilities attached to the products module. */
export const PRODUCT_AI_ASSISTANTS: AiAssistantDescriptor[] = [
  { id: "product-description", enabled: false },
  { id: "product-seo", enabled: false },
  { id: "image-enhance", enabled: false },
  { id: "translation", enabled: false },
];

export async function generateProductDescription(
  _request: AiDescriptionRequest,
): Promise<never> {
  throw new Error("AI product description is not enabled yet.");
}

export async function generateProductSeo(_request: AiSeoRequest): Promise<never> {
  throw new Error("AI SEO is not enabled yet.");
}

export async function enhanceProductImage(
  _request: AiImageEnhanceRequest,
): Promise<never> {
  throw new Error("AI image enhancement is not enabled yet.");
}

export async function translateProductContent(
  _request: AiTranslationRequest,
): Promise<never> {
  throw new Error("AI translation is not enabled yet.");
}
