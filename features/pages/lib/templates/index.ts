import { createDefaultSection } from "@/features/pages/lib/sections/defaults";
import type { PageDocument, TemplateId } from "@/features/pages/lib/types";

type TemplateDefinition = {
  id: TemplateId;
  nameKey: string;
  descriptionKey: string;
  build: () => PageDocument;
};

function doc(sections: ReturnType<typeof createDefaultSection>[]): PageDocument {
  return { version: 1, sections };
}

export const templates: TemplateDefinition[] = [
  {
    id: "product_landing",
    nameKey: "templates.productLanding.name",
    descriptionKey: "templates.productLanding.description",
    build: () =>
      doc([
        createDefaultSection("hero"),
        createDefaultSection("product_information"),
        createDefaultSection("features"),
        createDefaultSection("testimonials"),
        createDefaultSection("cta"),
      ]),
  },
  {
    id: "black_friday",
    nameKey: "templates.blackFriday.name",
    descriptionKey: "templates.blackFriday.description",
    build: () =>
      doc([
        createDefaultSection("hero"),
        createDefaultSection("countdown_timer"),
        createDefaultSection("offer"),
        createDefaultSection("pricing"),
        createDefaultSection("cta"),
      ]),
  },
  {
    id: "flash_sale",
    nameKey: "templates.flashSale.name",
    descriptionKey: "templates.flashSale.description",
    build: () =>
      doc([
        createDefaultSection("hero"),
        createDefaultSection("countdown_timer"),
        createDefaultSection("offer"),
        createDefaultSection("trust_badges"),
        createDefaultSection("cta"),
      ]),
  },
  {
    id: "single_product",
    nameKey: "templates.singleProduct.name",
    descriptionKey: "templates.singleProduct.description",
    build: () =>
      doc([
        createDefaultSection("hero"),
        createDefaultSection("product_information"),
        createDefaultSection("product_variants"),
        createDefaultSection("guarantee"),
        createDefaultSection("cta"),
      ]),
  },
  {
    id: "multi_product",
    nameKey: "templates.multiProduct.name",
    descriptionKey: "templates.multiProduct.description",
    build: () =>
      doc([
        createDefaultSection("hero"),
        createDefaultSection("image_gallery"),
        createDefaultSection("features"),
        createDefaultSection("pricing"),
        createDefaultSection("cta"),
      ]),
  },
  {
    id: "lead_generation",
    nameKey: "templates.leadGeneration.name",
    descriptionKey: "templates.leadGeneration.description",
    build: () =>
      doc([
        createDefaultSection("hero"),
        createDefaultSection("benefits"),
        createDefaultSection("newsletter"),
        createDefaultSection("faq"),
      ]),
  },
  {
    id: "coming_soon",
    nameKey: "templates.comingSoon.name",
    descriptionKey: "templates.comingSoon.description",
    build: () =>
      doc([
        createDefaultSection("hero"),
        createDefaultSection("countdown_timer"),
        createDefaultSection("newsletter"),
      ]),
  },
  {
    id: "thank_you",
    nameKey: "templates.thankYou.name",
    descriptionKey: "templates.thankYou.description",
    build: () =>
      doc([
        createDefaultSection("hero"),
        createDefaultSection("statistics"),
        createDefaultSection("cta"),
        createDefaultSection("footer"),
      ]),
  },
];

export function getTemplate(id: TemplateId): TemplateDefinition | undefined {
  return templates.find((t) => t.id === id);
}

export function buildTemplateDocument(id: TemplateId): PageDocument {
  const template = getTemplate(id);
  if (!template) {
    return { version: 1, sections: [createDefaultSection("hero")] };
  }
  return template.build();
}
