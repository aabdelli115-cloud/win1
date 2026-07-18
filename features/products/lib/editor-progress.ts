import { EDITOR_SECTIONS } from "@/features/products/lib/constants";
import type { EditorSection, ProductFormValues } from "@/features/products/lib/types";

export type SectionProgress = {
  section: EditorSection;
  complete: boolean;
  weight: number;
};

const SECTION_WEIGHTS: Record<EditorSection, number> = {
  basic: 25,
  images: 20,
  pricing: 15,
  inventory: 10,
  variants: 10,
  seo: 10,
  publishing: 10,
};

function isSectionComplete(
  section: EditorSection,
  values: ProductFormValues,
): boolean {
  switch (section) {
    case "basic":
      return values.name.trim().length > 0;
    case "images":
      return values.images.length > 0;
    case "pricing":
      return values.priceAmount > 0;
    case "inventory":
      return !values.trackInventory || values.sku.trim().length > 0;
    case "variants":
      return (
        values.variants.options.length === 0 ||
        values.variants.combinations.some((c) => c.price_amount != null)
      );
    case "seo":
      return (
        values.seoTitle.trim().length > 0 || values.seoDescription.trim().length > 0
      );
    case "publishing":
      return values.status !== "draft" || Boolean(values.publishedAt);
    default:
      return false;
  }
}

export function computeEditorProgress(values: ProductFormValues): {
  percent: number;
  sections: SectionProgress[];
} {
  const sections = EDITOR_SECTIONS.map((section) => ({
    section,
    complete: isSectionComplete(section, values),
    weight: SECTION_WEIGHTS[section],
  }));

  const totalWeight = sections.reduce((sum, s) => sum + s.weight, 0);
  const earned = sections.reduce(
    (sum, s) => sum + (s.complete ? s.weight : 0),
    0,
  );

  return {
    percent: totalWeight > 0 ? Math.round((earned / totalWeight) * 100) : 0,
    sections,
  };
}
