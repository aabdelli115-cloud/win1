import { z } from "zod";
import {
  COLOR_MODES,
  THEME_CONFIG_VERSION,
  THEME_PRESETS,
  type ThemeConfig,
  type ThemePreset,
} from "./types";
import { createDefaultThemeConfig } from "./presets";
import { MAX_CUSTOM_CSS_LENGTH, MAX_CUSTOM_JS_LENGTH } from "./constants";

const hexColor = z.string().regex(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/);

const colorPaletteSchema = z.object({
  primary: hexColor,
  secondary: hexColor,
  accent: hexColor,
  background: hexColor,
  surface: hexColor,
  card: hexColor,
  border: hexColor,
  text: hexColor,
  mutedText: hexColor,
  success: hexColor,
  warning: hexColor,
  error: hexColor,
  info: hexColor,
});

const buttonStyleSchema = z.object({
  borderRadius: z.number().min(0).max(32),
  paddingX: z.number().min(4).max(48),
  paddingY: z.number().min(4).max(32),
  hoverAnimation: z.enum(["none", "lift", "glow", "scale"]),
  focusRingWidth: z.number().min(0).max(8),
});

export const themeConfigSchema = z.object({
  version: z.literal(THEME_CONFIG_VERSION),
  colorMode: z.enum(COLOR_MODES),
  branding: z.object({
    logoUrl: z.string().nullable(),
    faviconUrl: z.string().nullable(),
    storeIconUrl: z.string().nullable(),
    loadingScreenLogoUrl: z.string().nullable(),
    browserThemeColor: hexColor,
  }),
  colors: z.object({
    light: colorPaletteSchema,
    dark: colorPaletteSchema,
  }),
  typography: z.object({
    headingFont: z.string().min(1).max(100),
    bodyFont: z.string().min(1).max(100),
    buttonFont: z.string().min(1).max(100),
    baseFontSize: z.number().min(12).max(24),
    headingScale: z.number().min(1).max(2),
    lineHeight: z.number().min(1).max(2.5),
    letterSpacing: z.number().min(-2).max(4),
    headingWeight: z.number().min(100).max(900),
    bodyWeight: z.number().min(100).max(900),
    buttonWeight: z.number().min(100).max(900),
    rtlFontOverride: z.string().nullable(),
  }),
  buttons: z.object({
    primary: buttonStyleSchema,
    secondary: buttonStyleSchema,
    outline: buttonStyleSchema,
    ghost: buttonStyleSchema,
  }),
  header: z.object({
    logoPosition: z.enum(["left", "center"]),
    menuPosition: z.enum(["left", "center", "right"]),
    showSearch: z.boolean(),
    showWishlist: z.boolean(),
    showCart: z.boolean(),
    showAccount: z.boolean(),
    showLanguageSwitcher: z.boolean(),
    showCurrencySwitcher: z.boolean(),
    sticky: z.boolean(),
    transparent: z.boolean(),
    showAnnouncementBar: z.boolean(),
    height: z.number().min(48).max(120),
  }),
  footer: z.object({
    columns: z.array(
      z.object({
        id: z.string(),
        title: z.string(),
        links: z.array(z.object({ label: z.string(), href: z.string() })),
      }),
    ),
    showNewsletter: z.boolean(),
    showSocialLinks: z.boolean(),
    showPaymentIcons: z.boolean(),
    copyrightText: z.string(),
    backgroundColor: hexColor.nullable(),
  }),
  productCard: z.object({
    imageRatio: z.enum(["1/1", "3/4", "4/3", "16/9"]),
    borderRadius: z.number().min(0).max(32),
    hoverEffect: z.enum(["none", "lift", "zoom", "overlay"]),
    showSaleBadge: z.boolean(),
    showDiscountBadge: z.boolean(),
    showQuickView: z.boolean(),
    showAddToCart: z.boolean(),
    showWishlist: z.boolean(),
    showRating: z.boolean(),
    showStockStatus: z.boolean(),
  }),
  navigation: z.object({
    desktopStyle: z.enum(["horizontal", "centered", "split"]),
    mobileStyle: z.enum(["drawer", "fullscreen"]),
    showIcons: z.boolean(),
    activeStyle: z.enum(["underline", "pill", "bold"]),
    megaMenuEnabled: z.boolean(),
    items: z.array(
      z.object({
        id: z.string(),
        label: z.string(),
        href: z.string(),
        icon: z.string().nullable(),
      }),
    ),
  }),
  announcementBar: z.object({
    enabled: z.boolean(),
    text: z.string(),
    link: z.string().nullable(),
    backgroundColor: hexColor.nullable(),
    textColor: hexColor.nullable(),
    dismissible: z.boolean(),
  }),
  blog: z.object({
    enabled: z.boolean(),
    layout: z.enum(["grid", "list"]),
    showAuthor: z.boolean(),
    showDate: z.boolean(),
  }),
  checkout: z.object({
    layout: z.enum(["single", "multi-step"]),
    showTrustBadges: z.boolean(),
    accentColor: hexColor.nullable(),
  }),
  animations: z.object({
    pageTransition: z.enum(["none", "fade", "slide", "scale"]),
    buttonAnimation: z.enum(["none", "pulse", "bounce"]),
    cardAnimation: z.enum(["none", "fade-up", "stagger"]),
    hoverEffects: z.boolean(),
    reducedMotionRespect: z.boolean(),
  }),
  responsive: z.object({
    desktop: z.object({
      headerHeight: z.number().nullable(),
      baseFontSize: z.number().nullable(),
      productCardColumns: z.number().nullable(),
    }),
    tablet: z.object({
      headerHeight: z.number().nullable(),
      baseFontSize: z.number().nullable(),
      productCardColumns: z.number().nullable(),
    }),
    mobile: z.object({
      headerHeight: z.number().nullable(),
      baseFontSize: z.number().nullable(),
      productCardColumns: z.number().nullable(),
    }),
  }),
  customCss: z.string().max(MAX_CUSTOM_CSS_LENGTH),
  customJs: z.string().max(MAX_CUSTOM_JS_LENGTH),
});

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function deepMerge<T extends Record<string, unknown>>(base: T, patch: Record<string, unknown>): T {
  const result = { ...base };
  for (const key of Object.keys(patch)) {
    const patchVal = patch[key];
    const baseVal = base[key];
    if (isRecord(baseVal) && isRecord(patchVal)) {
      result[key as keyof T] = deepMerge(
        baseVal as Record<string, unknown>,
        patchVal,
      ) as T[keyof T];
    } else if (patchVal !== undefined) {
      result[key as keyof T] = patchVal as T[keyof T];
    }
  }
  return result;
}

export function parseThemeConfig(raw: unknown, preset: ThemePreset = "default"): ThemeConfig {
  const defaults = createDefaultThemeConfig(preset);

  if (!isRecord(raw) || Object.keys(raw).length === 0) {
    return defaults;
  }

  const merged = deepMerge(
    defaults as unknown as Record<string, unknown>,
    raw,
  ) as unknown as ThemeConfig;

  merged.version = THEME_CONFIG_VERSION;

  const parsed = themeConfigSchema.safeParse(merged);
  if (parsed.success) {
    return parsed.data;
  }

  return defaults;
}

export function parseThemePreset(value: unknown): ThemePreset | null {
  if (typeof value !== "string") return null;
  return THEME_PRESETS.includes(value as ThemePreset) ? (value as ThemePreset) : null;
}

export function validateThemeConfig(config: ThemeConfig): { ok: true } | { ok: false; error: string } {
  const parsed = themeConfigSchema.safeParse(config);
  if (!parsed.success) {
    return { ok: false, error: "invalid_config" };
  }
  return { ok: true };
}

const UNSAFE_CSS_PATTERNS = [
  /expression\s*\(/i,
  /javascript\s*:/i,
  /behavior\s*:/i,
  /@import\s+url\s*\(\s*["']?https?:/i,
  /url\s*\(\s*["']?javascript:/i,
];

export function validateCustomCss(css: string): { ok: true } | { ok: false; error: string } {
  if (css.length > MAX_CUSTOM_CSS_LENGTH) {
    return { ok: false, error: "css_too_long" };
  }
  for (const pattern of UNSAFE_CSS_PATTERNS) {
    if (pattern.test(css)) {
      return { ok: false, error: "css_unsafe" };
    }
  }
  return { ok: true };
}

const UNSAFE_JS_PATTERNS = [
  /eval\s*\(/i,
  /Function\s*\(/,
  /document\.cookie/i,
  /localStorage/i,
  /sessionStorage/i,
  /fetch\s*\(/i,
  /XMLHttpRequest/i,
  /import\s*\(/i,
  /require\s*\(/i,
];

export function validateCustomJs(js: string): { ok: true } | { ok: false; error: string } {
  if (js.length > MAX_CUSTOM_JS_LENGTH) {
    return { ok: false, error: "js_too_long" };
  }
  if (js.trim().length === 0) {
    return { ok: true };
  }
  for (const pattern of UNSAFE_JS_PATTERNS) {
    if (pattern.test(js)) {
      return { ok: false, error: "js_unsafe" };
    }
  }
  return { ok: true };
}

export function slugifyThemeName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 64) || "custom-theme";
}
