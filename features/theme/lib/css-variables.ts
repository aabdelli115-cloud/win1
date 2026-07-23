import type { ColorMode, ThemeColorPalette, ThemeConfig, ViewportMode } from "./types";

export type ResolvedColorMode = "light" | "dark";

export function resolveColorMode(
  config: ThemeConfig,
  systemPrefersDark = false,
): ResolvedColorMode {
  if (config.colorMode === "system") {
    return systemPrefersDark ? "dark" : "light";
  }
  return config.colorMode;
}

export function getActivePalette(
  config: ThemeConfig,
  mode: ResolvedColorMode,
): ThemeColorPalette {
  return config.colors[mode];
}

function aspectRatioToPadding(ratio: string): string {
  const map: Record<string, string> = {
    "1/1": "100%",
    "3/4": "133.33%",
    "4/3": "75%",
    "16/9": "56.25%",
  };
  return map[ratio] ?? "133.33%";
}

function hoverAnimationTransform(animation: string): string {
  switch (animation) {
    case "lift":
      return "translateY(-2px)";
    case "scale":
      return "scale(1.02)";
    default:
      return "none";
  }
}

export function themeConfigToCssVariables(
  config: ThemeConfig,
  options?: {
    colorMode?: ResolvedColorMode;
    viewport?: ViewportMode;
    storeName?: string;
  },
): Record<string, string> {
  const mode = options?.colorMode ?? "light";
  const palette = getActivePalette(config, mode);
  const viewport = options?.viewport ?? "desktop";
  const responsive = config.responsive[viewport];

  const baseFontSize = responsive.baseFontSize ?? config.typography.baseFontSize;
  const headerHeight = responsive.headerHeight ?? config.header.height;
  const productColumns = responsive.productCardColumns ?? (viewport === "mobile" ? 2 : viewport === "tablet" ? 3 : 4);

  const announcementBg =
    config.announcementBar.backgroundColor ?? palette.primary;
  const announcementText =
    config.announcementBar.textColor ??
    (palette.primary === config.colors.light.primary ? "#ffffff" : palette.text);

  const fonts = {
    heading: `"${config.typography.headingFont}", system-ui, sans-serif`,
    body: `"${config.typography.bodyFont}", system-ui, sans-serif`,
    button: `"${config.typography.buttonFont}", system-ui, sans-serif`,
  };

  return {
    "--theme-primary": palette.primary,
    "--theme-secondary": palette.secondary,
    "--theme-accent": palette.accent,
    "--theme-background": palette.background,
    "--theme-surface": palette.surface,
    "--theme-card": palette.card,
    "--theme-border": palette.border,
    "--theme-text": palette.text,
    "--theme-muted-text": palette.mutedText,
    "--theme-success": palette.success,
    "--theme-warning": palette.warning,
    "--theme-error": palette.error,
    "--theme-info": palette.info,
    "--theme-font-heading": fonts.heading,
    "--theme-font-body": fonts.body,
    "--theme-font-button": fonts.button,
    "--theme-font-size-base": `${baseFontSize}px`,
    "--theme-line-height": String(config.typography.lineHeight),
    "--theme-letter-spacing": `${config.typography.letterSpacing}px`,
    "--theme-heading-weight": String(config.typography.headingWeight),
    "--theme-body-weight": String(config.typography.bodyWeight),
    "--theme-button-weight": String(config.typography.buttonWeight),
    "--theme-btn-radius": `${config.buttons.primary.borderRadius}px`,
    "--theme-btn-primary-px": `${config.buttons.primary.paddingX}px`,
    "--theme-btn-primary-py": `${config.buttons.primary.paddingY}px`,
    "--theme-btn-hover-transform": hoverAnimationTransform(config.buttons.primary.hoverAnimation),
    "--theme-header-height": `${headerHeight}px`,
    "--theme-product-card-radius": `${config.productCard.borderRadius}px`,
    "--theme-product-image-padding": aspectRatioToPadding(config.productCard.imageRatio),
    "--theme-product-columns": String(productColumns),
    "--theme-announcement-bg": announcementBg,
    "--theme-announcement-text": announcementText,
    "--theme-footer-bg": config.footer.backgroundColor ?? palette.surface,
    "--theme-browser-color": config.branding.browserThemeColor,
  };
}

export function themeConfigToStyleBlock(
  config: ThemeConfig,
  options?: Parameters<typeof themeConfigToCssVariables>[1],
): string {
  const vars = themeConfigToCssVariables(config, options);
  const varLines = Object.entries(vars)
    .map(([key, value]) => `  ${key}: ${value};`)
    .join("\n");

  const cssValidation = config.customCss.trim();
  const safeCss = cssValidation.length > 0 ? `\n${cssValidation}` : "";

  return `:root {\n${varLines}\n}${safeCss}`;
}

export function googleFontsUrl(config: ThemeConfig, rtl = false): string {
  const families = new Set([
    config.typography.headingFont,
    config.typography.bodyFont,
    config.typography.buttonFont,
  ]);

  if (rtl && config.typography.rtlFontOverride) {
    families.add(config.typography.rtlFontOverride);
  }

  const params = [...families]
    .map((f) => `family=${encodeURIComponent(f)}:wght@400;500;600;700`)
    .join("&");

  return `https://fonts.googleapis.com/css2?${params}&display=swap`;
}

export function checkColorContrast(
  foreground: string,
  background: string,
): { ratio: number; passesAA: boolean; passesAAA: boolean } {
  const fg = hexToRgb(foreground);
  const bg = hexToRgb(background);
  if (!fg || !bg) {
    return { ratio: 0, passesAA: false, passesAAA: false };
  }

  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  const ratio = (lighter + 0.05) / (darker + 0.05);

  return {
    ratio: Math.round(ratio * 100) / 100,
    passesAA: ratio >= 4.5,
    passesAAA: ratio >= 7,
  };
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const normalized = hex.replace("#", "");
  const full =
    normalized.length === 3
      ? normalized
          .split("")
          .map((c) => c + c)
          .join("")
      : normalized.slice(0, 6);

  if (!/^[0-9a-f]{6}$/i.test(full)) return null;

  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

function relativeLuminance(rgb: { r: number; g: number; b: number }): number {
  const [r, g, b] = [rgb.r, rgb.g, rgb.b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
