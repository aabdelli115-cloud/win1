import {
  LANDING_PAGE_MIN_HEIGHT,
  LANDING_PAGE_MIN_WIDTH,
} from "@/features/products/lib/landing-page/constants";
import type { ProductImage } from "@/features/products/lib/types";

export type LandingImageResolution = {
  id: string;
  url: string;
  width: number;
  height: number;
  meetsMinimum: boolean;
};

function loadImageDimensions(
  url: string,
): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export async function checkLandingPageImageResolutions(
  images: ProductImage[],
): Promise<LandingImageResolution[]> {
  const results: LandingImageResolution[] = [];

  for (const image of images) {
    const dims = await loadImageDimensions(image.url);
    if (!dims) continue;

    results.push({
      id: image.id,
      url: image.url,
      width: dims.width,
      height: dims.height,
      meetsMinimum:
        dims.width >= LANDING_PAGE_MIN_WIDTH &&
        dims.height >= LANDING_PAGE_MIN_HEIGHT,
    });
  }

  return results;
}

export function hasLandingPageReadyImage(resolutions: LandingImageResolution[]): boolean {
  return resolutions.some((r) => r.meetsMinimum);
}
