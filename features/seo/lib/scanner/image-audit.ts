import type { ImageSeoAuditItem } from "@/features/seo/lib/types";

type MediaInput = {
  id: string;
  productId: string;
  productName: string;
  imageUrl: string;
  altText: string | null;
  title: string | null;
  metadata: unknown;
};

export function auditImages(media: MediaInput[]): ImageSeoAuditItem[] {
  return media.map((m) => {
    const url = m.imageUrl.toLowerCase();
    const hasWebp = url.endsWith(".webp") || url.includes(".webp?");

    return {
      id: m.id,
      productId: m.productId,
      productName: m.productName,
      imageUrl: m.imageUrl,
      altText: m.altText,
      title: m.title,
      hasWebp,
      missingAlt: !m.altText?.trim(),
    };
  });
}

export function suggestAltText(productName: string, index = 0): string {
  const suffix = index > 0 ? ` — image ${index + 1}` : "";
  return `${productName}${suffix}`;
}
