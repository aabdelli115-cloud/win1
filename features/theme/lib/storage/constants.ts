export type ThemeAssetKind = "logo" | "favicon" | "background" | "banner";

export const MAX_THEME_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export const ACCEPTED_THEME_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
] as const;

export const ACCEPTED_THEME_FAVICON_TYPES = [
  ...ACCEPTED_THEME_IMAGE_TYPES,
  "image/x-icon",
  "image/vnd.microsoft.icon",
] as const;
