export const THEME_CONFIG_VERSION = 1 as const;

export const THEME_PRESETS = [
  "modern",
  "minimal",
  "luxury",
  "fashion",
  "electronics",
  "home",
  "beauty",
  "kids",
  "default",
] as const;

export type ThemePreset = (typeof THEME_PRESETS)[number];

export const COLOR_MODES = ["light", "dark", "system"] as const;
export type ColorMode = (typeof COLOR_MODES)[number];

export const VIEWPORT_MODES = ["desktop", "tablet", "mobile"] as const;
export type ViewportMode = (typeof VIEWPORT_MODES)[number];

export const CUSTOMIZER_SECTIONS = [
  "branding",
  "colors",
  "typography",
  "buttons",
  "header",
  "footer",
  "navigation",
  "productCard",
  "announcementBar",
  "blog",
  "checkout",
  "animations",
  "customCss",
  "customJs",
] as const;

export type CustomizerSection = (typeof CUSTOMIZER_SECTIONS)[number];

export type ThemeColorPalette = {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  card: string;
  border: string;
  text: string;
  mutedText: string;
  success: string;
  warning: string;
  error: string;
  info: string;
};

export type ThemeBranding = {
  logoUrl: string | null;
  faviconUrl: string | null;
  storeIconUrl: string | null;
  loadingScreenLogoUrl: string | null;
  browserThemeColor: string;
};

export type ThemeTypography = {
  headingFont: string;
  bodyFont: string;
  buttonFont: string;
  baseFontSize: number;
  headingScale: number;
  lineHeight: number;
  letterSpacing: number;
  headingWeight: number;
  bodyWeight: number;
  buttonWeight: number;
  rtlFontOverride: string | null;
};

export type ThemeButtonStyle = {
  borderRadius: number;
  paddingX: number;
  paddingY: number;
  hoverAnimation: "none" | "lift" | "glow" | "scale";
  focusRingWidth: number;
};

export type ThemeButtons = {
  primary: ThemeButtonStyle;
  secondary: ThemeButtonStyle;
  outline: ThemeButtonStyle;
  ghost: ThemeButtonStyle;
};

export type ThemeHeader = {
  logoPosition: "left" | "center";
  menuPosition: "left" | "center" | "right";
  showSearch: boolean;
  showWishlist: boolean;
  showCart: boolean;
  showAccount: boolean;
  showLanguageSwitcher: boolean;
  showCurrencySwitcher: boolean;
  sticky: boolean;
  transparent: boolean;
  showAnnouncementBar: boolean;
  height: number;
};

export type ThemeFooterColumn = {
  id: string;
  title: string;
  links: Array<{ label: string; href: string }>;
};

export type ThemeFooter = {
  columns: ThemeFooterColumn[];
  showNewsletter: boolean;
  showSocialLinks: boolean;
  showPaymentIcons: boolean;
  copyrightText: string;
  backgroundColor: string | null;
};

export type ThemeProductCard = {
  imageRatio: "1/1" | "3/4" | "4/3" | "16/9";
  borderRadius: number;
  hoverEffect: "none" | "lift" | "zoom" | "overlay";
  showSaleBadge: boolean;
  showDiscountBadge: boolean;
  showQuickView: boolean;
  showAddToCart: boolean;
  showWishlist: boolean;
  showRating: boolean;
  showStockStatus: boolean;
};

export type ThemeNavigation = {
  desktopStyle: "horizontal" | "centered" | "split";
  mobileStyle: "drawer" | "fullscreen";
  showIcons: boolean;
  activeStyle: "underline" | "pill" | "bold";
  megaMenuEnabled: boolean;
  items: Array<{ id: string; label: string; href: string; icon: string | null }>;
};

export type ThemeAnnouncementBar = {
  enabled: boolean;
  text: string;
  link: string | null;
  backgroundColor: string | null;
  textColor: string | null;
  dismissible: boolean;
};

export type ThemeBlog = {
  enabled: boolean;
  layout: "grid" | "list";
  showAuthor: boolean;
  showDate: boolean;
};

export type ThemeCheckout = {
  layout: "single" | "multi-step";
  showTrustBadges: boolean;
  accentColor: string | null;
};

export type ThemeAnimations = {
  pageTransition: "none" | "fade" | "slide" | "scale";
  buttonAnimation: "none" | "pulse" | "bounce";
  cardAnimation: "none" | "fade-up" | "stagger";
  hoverEffects: boolean;
  reducedMotionRespect: boolean;
};

export type ThemeResponsiveOverrides = {
  headerHeight: number | null;
  baseFontSize: number | null;
  productCardColumns: number | null;
};

export type ThemeResponsive = {
  desktop: ThemeResponsiveOverrides;
  tablet: ThemeResponsiveOverrides;
  mobile: ThemeResponsiveOverrides;
};

export type ThemeConfig = {
  version: typeof THEME_CONFIG_VERSION;
  colorMode: ColorMode;
  branding: ThemeBranding;
  colors: {
    light: ThemeColorPalette;
    dark: ThemeColorPalette;
  };
  typography: ThemeTypography;
  buttons: ThemeButtons;
  header: ThemeHeader;
  footer: ThemeFooter;
  productCard: ThemeProductCard;
  navigation: ThemeNavigation;
  announcementBar: ThemeAnnouncementBar;
  blog: ThemeBlog;
  checkout: ThemeCheckout;
  animations: ThemeAnimations;
  responsive: ThemeResponsive;
  customCss: string;
  customJs: string;
};

export type StoreThemeRow = {
  id: string;
  store_id: string;
  name: string;
  slug: string;
  is_active: boolean;
  is_system: boolean;
  preset: ThemePreset | null;
  config: ThemeConfig;
  created_at: string;
  updated_at: string;
};

export type ThemeExportPayload = {
  version: typeof THEME_CONFIG_VERSION;
  name: string;
  preset: ThemePreset | null;
  config: ThemeConfig;
  exportedAt: string;
};

export type ThemeActionResult =
  | { success: true; themeId?: string }
  | { success: false; error: string };

export type ThemeSaveResult =
  | { success: true }
  | { success: false; error: string; fieldErrors?: Record<string, string> };

export type ThemeImportResult =
  | { success: true; themeId: string }
  | { success: false; error: string };
