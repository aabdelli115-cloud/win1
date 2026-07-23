import type { ThemeColorPalette, ThemeConfig, ThemePreset } from "./types";
import { THEME_CONFIG_VERSION } from "./types";

const BASE_LIGHT: ThemeColorPalette = {
  primary: "#2563eb",
  secondary: "#f1f5f9",
  accent: "#eff6ff",
  background: "#ffffff",
  surface: "#f8fafc",
  card: "#ffffff",
  border: "#e2e8f0",
  text: "#0f172a",
  mutedText: "#64748b",
  success: "#10b981",
  warning: "#f59e0b",
  error: "#ef4444",
  info: "#3b82f6",
};

const BASE_DARK: ThemeColorPalette = {
  primary: "#3b82f6",
  secondary: "#1e293b",
  accent: "#1e3a5f",
  background: "#0f172a",
  surface: "#1e293b",
  card: "#1e293b",
  border: "#334155",
  text: "#f8fafc",
  mutedText: "#94a3b8",
  success: "#34d399",
  warning: "#fbbf24",
  error: "#f87171",
  info: "#60a5fa",
};

const PRESET_COLOR_OVERRIDES: Record<
  ThemePreset,
  { light: Partial<ThemeColorPalette>; dark: Partial<ThemeColorPalette> }
> = {
  default: { light: {}, dark: {} },
  modern: {
    light: { primary: "#2563eb", accent: "#eff6ff" },
    dark: { primary: "#3b82f6", accent: "#1e3a5f" },
  },
  minimal: {
    light: {
      primary: "#18181b",
      secondary: "#fafafa",
      accent: "#f4f4f5",
      background: "#ffffff",
      surface: "#fafafa",
    },
    dark: {
      primary: "#fafafa",
      secondary: "#27272a",
      accent: "#3f3f46",
      background: "#09090b",
      surface: "#18181b",
    },
  },
  luxury: {
    light: {
      primary: "#c9a962",
      secondary: "#faf8f5",
      accent: "#f5f0e8",
      background: "#faf8f5",
      text: "#1a1a1a",
    },
    dark: {
      primary: "#d4b978",
      secondary: "#1a1814",
      accent: "#2a2520",
      background: "#0f0e0c",
      text: "#f5f0e8",
    },
  },
  fashion: {
    light: {
      primary: "#be185d",
      accent: "#fdf2f8",
      secondary: "#fce7f3",
    },
    dark: {
      primary: "#f472b6",
      accent: "#500724",
      secondary: "#831843",
    },
  },
  electronics: {
    light: {
      primary: "#0891b2",
      accent: "#ecfeff",
      secondary: "#cffafe",
    },
    dark: {
      primary: "#22d3ee",
      accent: "#164e63",
      secondary: "#155e75",
    },
  },
  home: {
    light: {
      primary: "#059669",
      accent: "#ecfdf5",
      secondary: "#d1fae5",
    },
    dark: {
      primary: "#34d399",
      accent: "#064e3b",
      secondary: "#065f46",
    },
  },
  beauty: {
    light: {
      primary: "#db2777",
      accent: "#fdf2f8",
      secondary: "#fbcfe8",
    },
    dark: {
      primary: "#f472b6",
      accent: "#500724",
      secondary: "#831843",
    },
  },
  kids: {
    light: {
      primary: "#7c3aed",
      accent: "#f5f3ff",
      secondary: "#ede9fe",
    },
    dark: {
      primary: "#a78bfa",
      accent: "#4c1d95",
      secondary: "#5b21b6",
    },
  },
};

const PRESET_TYPOGRAPHY: Record<
  ThemePreset,
  { headingFont: string; bodyFont: string; buttonFont: string }
> = {
  default: { headingFont: "Inter", bodyFont: "Inter", buttonFont: "Inter" },
  modern: { headingFont: "Inter", bodyFont: "Inter", buttonFont: "Inter" },
  minimal: { headingFont: "Inter", bodyFont: "Inter", buttonFont: "Inter" },
  luxury: { headingFont: "Playfair Display", bodyFont: "Lora", buttonFont: "Montserrat" },
  fashion: { headingFont: "Montserrat", bodyFont: "Open Sans", buttonFont: "Montserrat" },
  electronics: { headingFont: "Roboto", bodyFont: "Roboto", buttonFont: "Roboto" },
  home: { headingFont: "Merriweather", bodyFont: "Open Sans", buttonFont: "Nunito" },
  beauty: { headingFont: "Playfair Display", bodyFont: "Lato", buttonFont: "Poppins" },
  kids: { headingFont: "Nunito", bodyFont: "Nunito", buttonFont: "Nunito" },
};

function mergePalette(base: ThemeColorPalette, overrides: Partial<ThemeColorPalette>): ThemeColorPalette {
  return { ...base, ...overrides };
}

export function createDefaultThemeConfig(preset: ThemePreset = "default"): ThemeConfig {
  const colors = PRESET_COLOR_OVERRIDES[preset];
  const fonts = PRESET_TYPOGRAPHY[preset];

  return {
    version: THEME_CONFIG_VERSION,
    colorMode: "light",
    branding: {
      logoUrl: null,
      faviconUrl: null,
      storeIconUrl: null,
      loadingScreenLogoUrl: null,
      browserThemeColor: mergePalette(BASE_LIGHT, colors.light).primary,
    },
    colors: {
      light: mergePalette(BASE_LIGHT, colors.light),
      dark: mergePalette(BASE_DARK, colors.dark),
    },
    typography: {
      headingFont: fonts.headingFont,
      bodyFont: fonts.bodyFont,
      buttonFont: fonts.buttonFont,
      baseFontSize: 16,
      headingScale: 1.25,
      lineHeight: 1.6,
      letterSpacing: 0,
      headingWeight: 700,
      bodyWeight: 400,
      buttonWeight: 600,
      rtlFontOverride: "Cairo",
    },
    buttons: {
      primary: { borderRadius: 12, paddingX: 20, paddingY: 10, hoverAnimation: "lift", focusRingWidth: 2 },
      secondary: { borderRadius: 12, paddingX: 20, paddingY: 10, hoverAnimation: "none", focusRingWidth: 2 },
      outline: { borderRadius: 12, paddingX: 20, paddingY: 10, hoverAnimation: "glow", focusRingWidth: 2 },
      ghost: { borderRadius: 12, paddingX: 16, paddingY: 8, hoverAnimation: "none", focusRingWidth: 2 },
    },
    header: {
      logoPosition: "left",
      menuPosition: "center",
      showSearch: true,
      showWishlist: true,
      showCart: true,
      showAccount: true,
      showLanguageSwitcher: true,
      showCurrencySwitcher: false,
      sticky: true,
      transparent: false,
      showAnnouncementBar: true,
      height: 64,
    },
    footer: {
      columns: [
        {
          id: "col-shop",
          title: "Shop",
          links: [
            { label: "All Products", href: "/products" },
            { label: "New Arrivals", href: "/collections/new" },
            { label: "Best Sellers", href: "/collections/bestsellers" },
          ],
        },
        {
          id: "col-support",
          title: "Support",
          links: [
            { label: "Contact", href: "/contact" },
            { label: "FAQ", href: "/faq" },
            { label: "Shipping", href: "/shipping" },
          ],
        },
      ],
      showNewsletter: true,
      showSocialLinks: true,
      showPaymentIcons: true,
      copyrightText: "© {year} {storeName}. All rights reserved.",
      backgroundColor: null,
    },
    productCard: {
      imageRatio: "3/4",
      borderRadius: 12,
      hoverEffect: "lift",
      showSaleBadge: true,
      showDiscountBadge: true,
      showQuickView: true,
      showAddToCart: true,
      showWishlist: true,
      showRating: true,
      showStockStatus: true,
    },
    navigation: {
      desktopStyle: "horizontal",
      mobileStyle: "drawer",
      showIcons: false,
      activeStyle: "underline",
      megaMenuEnabled: false,
      items: [
        { id: "nav-home", label: "Home", href: "/", icon: null },
        { id: "nav-shop", label: "Shop", href: "/products", icon: null },
        { id: "nav-about", label: "About", href: "/about", icon: null },
        { id: "nav-contact", label: "Contact", href: "/contact", icon: null },
      ],
    },
    announcementBar: {
      enabled: true,
      text: "Free shipping on orders over 5000 DZD",
      link: "/shipping",
      backgroundColor: null,
      textColor: null,
      dismissible: true,
    },
    blog: {
      enabled: false,
      layout: "grid",
      showAuthor: true,
      showDate: true,
    },
    checkout: {
      layout: "single",
      showTrustBadges: true,
      accentColor: null,
    },
    animations: {
      pageTransition: "fade",
      buttonAnimation: "none",
      cardAnimation: "fade-up",
      hoverEffects: true,
      reducedMotionRespect: true,
    },
    responsive: {
      desktop: { headerHeight: null, baseFontSize: null, productCardColumns: 4 },
      tablet: { headerHeight: null, baseFontSize: null, productCardColumns: 3 },
      mobile: { headerHeight: null, baseFontSize: null, productCardColumns: 2 },
    },
    customCss: "",
    customJs: "",
  };
}

export function getPresetDisplayGradient(preset: ThemePreset): string {
  const gradients: Record<ThemePreset, string> = {
    default: "from-primary/25 via-accent/15 to-primary/10",
    modern: "from-blue-500/30 via-blue-400/20 to-indigo-500/15",
    minimal: "from-muted via-background to-muted/50",
    luxury: "from-amber-200/40 via-stone-100 to-amber-100/30",
    fashion: "from-pink-500/25 via-rose-400/15 to-fuchsia-500/10",
    electronics: "from-cyan-500/25 via-teal-400/15 to-blue-500/10",
    home: "from-emerald-500/25 via-green-400/15 to-teal-500/10",
    beauty: "from-pink-400/25 via-rose-300/15 to-purple-400/10",
    kids: "from-violet-500/25 via-purple-400/15 to-fuchsia-500/10",
  };
  return gradients[preset];
}
