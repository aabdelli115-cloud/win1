import type { Json } from "@/infrastructure/supabase/database.types";
import type { ProductImage } from "@/features/products/lib/types";

export function parseProductImages(raw: Json): ProductImage[] {
  if (!Array.isArray(raw)) return [];

  const images: ProductImage[] = [];

  for (let index = 0; index < raw.length; index += 1) {
    const item = raw[index];
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;

    const obj = item as Record<string, unknown>;
    const url = typeof obj.url === "string" ? obj.url : "";
    if (!url) continue;

    images.push({
      id: typeof obj.id === "string" ? obj.id : crypto.randomUUID(),
      url,
      alt: typeof obj.alt === "string" ? obj.alt : undefined,
      position: typeof obj.position === "number" ? obj.position : index,
      mediaType:
        obj.mediaType === "image" ||
        obj.mediaType === "video" ||
        obj.mediaType === "image_360"
          ? obj.mediaType
          : undefined,
      storagePath:
        typeof obj.storagePath === "string" ? obj.storagePath : undefined,
    });
  }

  return images
    .sort((a, b) => a.position - b.position)
    .map((img, index) => ({ ...img, position: index }));
}

export function serializeProductImages(images: ProductImage[]): Json {
  return images.map((img, index) => ({
    id: img.id,
    url: img.url,
    alt: img.alt ?? null,
    position: index,
    mediaType: img.mediaType ?? "image",
    storagePath: img.storagePath ?? null,
  }));
}

export function extractStoragePathFromUrl(
  url: string,
  storeId: string,
): string | null {
  try {
    const parsed = new URL(url);
    const marker = `/product-images/${storeId}/`;
    const idx = parsed.pathname.indexOf(marker);
    if (idx === -1) return null;
    return `${storeId}/${parsed.pathname.slice(idx + marker.length)}`;
  } catch {
    return null;
  }
}

export function resolveCoverImage(
  images: ProductImage[],
  coverImageUrl: string | null,
): string | null {
  if (coverImageUrl && images.some((img) => img.url === coverImageUrl)) {
    return coverImageUrl;
  }
  return images[0]?.url ?? null;
}
