import type { JsonLdSchema } from "@/features/seo/lib/types";

export type JsonLdNode = Record<string, unknown>;

export type OrganizationInput = {
  name: string;
  url: string;
  logo?: string | null;
  description?: string | null;
  sameAs?: string[];
};

export type WebsiteInput = {
  name: string;
  url: string;
  description?: string | null;
  language?: string;
};

export type ProductSchemaInput = {
  name: string;
  description?: string | null;
  image?: string | null;
  url: string;
  sku?: string;
  brand?: string | null;
  price: number;
  currency: string;
  availability?: "InStock" | "OutOfStock" | "PreOrder";
};

export type BreadcrumbInput = {
  items: Array<{ name: string; url: string }>;
};

export type FaqInput = {
  questions: Array<{ question: string; answer: string }>;
};

export type LocalBusinessInput = {
  name: string;
  url: string;
  address?: string | null;
  telephone?: string | null;
  image?: string | null;
};

export function generateOrganizationSchema(input: OrganizationInput): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: input.name,
    url: input.url,
    ...(input.logo ? { logo: input.logo } : {}),
    ...(input.description ? { description: input.description } : {}),
    ...(input.sameAs?.length ? { sameAs: input.sameAs } : {}),
  };
}

export function generateWebsiteSchema(input: WebsiteInput): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: input.name,
    url: input.url,
    ...(input.description ? { description: input.description } : {}),
    inLanguage: input.language ?? "ar",
    potentialAction: {
      "@type": "SearchAction",
      target: `${input.url}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function generateProductSchema(input: ProductSchemaInput): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: input.name,
    ...(input.description ? { description: input.description } : {}),
    ...(input.image ? { image: input.image } : {}),
    url: input.url,
    ...(input.sku ? { sku: input.sku } : {}),
    ...(input.brand
      ? { brand: { "@type": "Brand", name: input.brand } }
      : {}),
    offers: {
      "@type": "Offer",
      price: input.price,
      priceCurrency: input.currency,
      availability: `https://schema.org/${input.availability ?? "InStock"}`,
      url: input.url,
    },
  };
}

export function generateArticleSchema(input: {
  headline: string;
  description?: string | null;
  url: string;
  image?: string | null;
  datePublished?: string;
  author?: string;
}): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.headline,
    ...(input.description ? { description: input.description } : {}),
    url: input.url,
    ...(input.image ? { image: input.image } : {}),
    ...(input.datePublished ? { datePublished: input.datePublished } : {}),
    ...(input.author
      ? { author: { "@type": "Person", name: input.author } }
      : {}),
  };
}

export function generateBreadcrumbSchema(input: BreadcrumbInput): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: input.items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function generateFaqSchema(input: FaqInput): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: input.questions.map((q) => ({
      "@type": "Question",
      name: q.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: q.answer,
      },
    })),
  };
}

export function generateReviewSchema(input: {
  itemName: string;
  ratingValue: number;
  reviewCount: number;
}): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: input.itemName,
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: input.ratingValue,
      reviewCount: input.reviewCount,
    },
  };
}

export function generateLocalBusinessSchema(input: LocalBusinessInput): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: input.name,
    url: input.url,
    ...(input.address
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: input.address,
          },
        }
      : {}),
    ...(input.telephone ? { telephone: input.telephone } : {}),
    ...(input.image ? { image: input.image } : {}),
  };
}

export function buildStoreJsonLd(input: {
  storeName: string;
  storeUrl: string;
  description?: string | null;
  logo?: string | null;
  language?: string;
  socialUrls?: string[];
  structuredData: Record<string, boolean>;
}): JsonLdNode[] {
  const schemas: JsonLdNode[] = [];

  if (input.structuredData.organization) {
    schemas.push(
      generateOrganizationSchema({
        name: input.storeName,
        url: input.storeUrl,
        logo: input.logo,
        description: input.description,
        sameAs: input.socialUrls,
      }),
    );
  }

  if (input.structuredData.website) {
    schemas.push(
      generateWebsiteSchema({
        name: input.storeName,
        url: input.storeUrl,
        description: input.description,
        language: input.language,
      }),
    );
  }

  return schemas;
}

export function validateJsonLd(schema: JsonLdNode): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!schema["@context"]) {
    errors.push("Missing @context");
  }

  if (!schema["@type"]) {
    errors.push("Missing @type");
  }

  const type = schema["@type"] as string;

  switch (type) {
    case "Organization":
      if (!schema.name) errors.push("Organization requires name");
      if (!schema.url) errors.push("Organization requires url");
      break;
    case "WebSite":
      if (!schema.name) errors.push("WebSite requires name");
      if (!schema.url) errors.push("WebSite requires url");
      break;
    case "Product":
      if (!schema.name) errors.push("Product requires name");
      if (!schema.offers) errors.push("Product requires offers");
      break;
    case "BreadcrumbList":
      if (!Array.isArray(schema.itemListElement)) {
        errors.push("BreadcrumbList requires itemListElement array");
      }
      break;
    case "FAQPage":
      if (!Array.isArray(schema.mainEntity)) {
        errors.push("FAQPage requires mainEntity array");
      }
      break;
    default:
      break;
  }

  return { valid: errors.length === 0, errors };
}

export function serializeJsonLd(schemas: JsonLdNode[]): string {
  if (schemas.length === 1) {
    return JSON.stringify(schemas[0]);
  }
  return JSON.stringify(schemas);
}

export const SCHEMA_LABELS: Record<JsonLdSchema, string> = {
  Organization: "Organization",
  WebSite: "Website",
  Product: "Product",
  Article: "Article",
  BreadcrumbList: "Breadcrumb",
  FAQPage: "FAQ",
  Review: "Review",
  LocalBusiness: "Local Business",
};
