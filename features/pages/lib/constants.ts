export const DEFAULT_PAGE_SIZE = 10;

export const PAGE_STATUSES = [
  "draft",
  "published",
  "scheduled",
  "unpublished",
] as const;

export const PAGE_SORT_FIELDS = [
  "name",
  "slug",
  "status",
  "view_count",
  "created_at",
  "updated_at",
] as const;

export const DEVICE_BREAKPOINTS = {
  desktop: 1280,
  tablet: 768,
  mobile: 375,
} as const;

export const MAX_UNDO_STACK = 50;

export const PAGE_ASSETS_BUCKET = "page-assets";

export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;

export const ACCEPTED_PAGE_MEDIA_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "video/mp4",
  "video/webm",
] as const;

export const TEMPLATE_IDS = [
  "product_landing",
  "black_friday",
  "flash_sale",
  "single_product",
  "multi_product",
  "lead_generation",
  "coming_soon",
  "thank_you",
] as const;

export const GLOBAL_COMPONENT_TYPES = [
  "header",
  "footer",
  "announcement_bar",
  "sticky_buy_button",
  "floating_whatsapp",
] as const;

export const SECTION_TYPES = [
  "hero",
  "features",
  "benefits",
  "image_gallery",
  "video",
  "testimonials",
  "before_after",
  "faq",
  "pricing",
  "countdown_timer",
  "offer",
  "product_information",
  "product_variants",
  "trust_badges",
  "guarantee",
  "statistics",
  "comparison_table",
  "cta",
  "newsletter",
  "contact",
  "map",
  "instagram_feed",
  "tiktok_feed",
  "whatsapp_button",
  "footer",
  "custom_html",
  "spacer",
  "divider",
] as const;
