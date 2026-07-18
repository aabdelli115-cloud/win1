export const LANDING_PAGE_MIN_WIDTH = 1080;
export const LANDING_PAGE_MIN_HEIGHT = 5000;

export const LANDING_PAGE_TEMPLATES = ["classic", "minimal", "bold"] as const;

export type LandingPageTemplate = (typeof LANDING_PAGE_TEMPLATES)[number];

export const LANDING_PAGE_SECTIONS = [
  "hero",
  "features",
  "gallery",
  "faq",
  "reviews",
] as const;

export type LandingPageSection = (typeof LANDING_PAGE_SECTIONS)[number];

export const DEFAULT_LANDING_PRIMARY_COLOR = "#2563EB";
