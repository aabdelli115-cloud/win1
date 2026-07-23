"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import type { CustomizerSection, ThemeConfig } from "@/features/theme/lib/types";
import { GOOGLE_FONTS } from "@/features/theme/lib/constants";
import { checkColorContrast } from "@/features/theme/lib/css-variables";
import {
  ColorPickerField,
  CustomizerSectionPanel,
  SelectField,
  SliderField,
  ToggleField,
} from "./controls/customizer-fields";
import { ThemeAssetUploadField } from "./controls/theme-asset-upload-field";

type CustomizerSectionContentProps = {
  section: CustomizerSection;
  config: ThemeConfig;
  storeId: string;
  storeName: string;
  onChange: (patch: Partial<ThemeConfig>) => void;
};

export function CustomizerSectionContent({
  section,
  config,
  storeId,
  storeName,
  onChange,
}: CustomizerSectionContentProps) {
  const t = useTranslations("themeBuilder.customizer.sections");

  const contrast = useMemo(() => {
    const palette = config.colors.light;
    return checkColorContrast(palette.text, palette.background);
  }, [config.colors.light]);

  switch (section) {
    case "branding":
      return (
        <CustomizerSectionPanel title={t("branding.title")}>
          <ThemeAssetUploadField
            storeId={storeId}
            kind="logo"
            label={t("branding.logo")}
            value={config.branding.logoUrl}
            onChange={(url) =>
              onChange({ branding: { ...config.branding, logoUrl: url } })
            }
          />
          <ThemeAssetUploadField
            storeId={storeId}
            kind="favicon"
            label={t("branding.favicon")}
            value={config.branding.faviconUrl}
            onChange={(url) =>
              onChange({ branding: { ...config.branding, faviconUrl: url } })
            }
          />
          <ThemeAssetUploadField
            storeId={storeId}
            kind="store-icon"
            label={t("branding.storeIcon")}
            value={config.branding.storeIconUrl}
            onChange={(url) =>
              onChange({ branding: { ...config.branding, storeIconUrl: url } })
            }
          />
          <ThemeAssetUploadField
            storeId={storeId}
            kind="loading-logo"
            label={t("branding.loadingLogo")}
            value={config.branding.loadingScreenLogoUrl}
            onChange={(url) =>
              onChange({ branding: { ...config.branding, loadingScreenLogoUrl: url } })
            }
          />
          <ColorPickerField
            id="browser-theme-color"
            label={t("branding.browserColor")}
            value={config.branding.browserThemeColor}
            onChange={(v) =>
              onChange({ branding: { ...config.branding, browserThemeColor: v } })
            }
          />
        </CustomizerSectionPanel>
      );

    case "colors":
      return (
        <CustomizerSectionPanel title={t("colors.title")}>
          <SelectField
            id="color-mode"
            label={t("colors.mode")}
            value={config.colorMode}
            onChange={(v) =>
              onChange({ colorMode: v as ThemeConfig["colorMode"] })
            }
            options={[
              { value: "light", label: t("colors.modes.light") },
              { value: "dark", label: t("colors.modes.dark") },
              { value: "system", label: t("colors.modes.system") },
            ]}
          />
          <p className="text-xs text-muted-foreground">
            {t("colors.contrast")}: {contrast.ratio}:1{" "}
            {contrast.passesAA ? "✓ AA" : "✗ AA"}
          </p>
          {(Object.keys(config.colors.light) as Array<keyof typeof config.colors.light>).map(
            (key) => (
              <ColorPickerField
                key={key}
                id={`color-light-${key}`}
                label={t(`colors.palette.${key}`)}
                value={config.colors.light[key]}
                onChange={(v) =>
                  onChange({
                    colors: {
                      ...config.colors,
                      light: { ...config.colors.light, [key]: v },
                    },
                  })
                }
              />
            ),
          )}
        </CustomizerSectionPanel>
      );

    case "typography":
      return (
        <CustomizerSectionPanel title={t("typography.title")}>
          <SelectField
            id="heading-font"
            label={t("typography.headingFont")}
            value={config.typography.headingFont}
            onChange={(v) =>
              onChange({ typography: { ...config.typography, headingFont: v } })
            }
            options={GOOGLE_FONTS.map((f) => ({ value: f.family, label: f.family }))}
          />
          <SelectField
            id="body-font"
            label={t("typography.bodyFont")}
            value={config.typography.bodyFont}
            onChange={(v) =>
              onChange({ typography: { ...config.typography, bodyFont: v } })
            }
            options={GOOGLE_FONTS.map((f) => ({ value: f.family, label: f.family }))}
          />
          <SelectField
            id="button-font"
            label={t("typography.buttonFont")}
            value={config.typography.buttonFont}
            onChange={(v) =>
              onChange({ typography: { ...config.typography, buttonFont: v } })
            }
            options={GOOGLE_FONTS.map((f) => ({ value: f.family, label: f.family }))}
          />
          <SelectField
            id="rtl-font"
            label={t("typography.rtlFont")}
            value={config.typography.rtlFontOverride ?? "Cairo"}
            onChange={(v) =>
              onChange({ typography: { ...config.typography, rtlFontOverride: v } })
            }
            options={GOOGLE_FONTS.filter((f) =>
              ["Cairo", "Tajawal", "Noto Sans Arabic", "IBM Plex Sans Arabic"].includes(
                f.family,
              ),
            ).map((f) => ({ value: f.family, label: f.family }))}
          />
          <SliderField
            id="base-font-size"
            label={t("typography.baseSize")}
            value={config.typography.baseFontSize}
            onChange={(v) =>
              onChange({ typography: { ...config.typography, baseFontSize: v } })
            }
            min={12}
            max={20}
            unit="px"
          />
          <SliderField
            id="line-height"
            label={t("typography.lineHeight")}
            value={config.typography.lineHeight}
            onChange={(v) =>
              onChange({ typography: { ...config.typography, lineHeight: v } })
            }
            min={1.2}
            max={2}
            step={0.1}
          />
          <SliderField
            id="letter-spacing"
            label={t("typography.letterSpacing")}
            value={config.typography.letterSpacing}
            onChange={(v) =>
              onChange({ typography: { ...config.typography, letterSpacing: v } })
            }
            min={-1}
            max={3}
            step={0.5}
            unit="px"
          />
        </CustomizerSectionPanel>
      );

    case "buttons":
      return (
        <CustomizerSectionPanel title={t("buttons.title")}>
          <SliderField
            id="btn-radius"
            label={t("buttons.borderRadius")}
            value={config.buttons.primary.borderRadius}
            onChange={(v) =>
              onChange({
                buttons: {
                  primary: { ...config.buttons.primary, borderRadius: v },
                  secondary: { ...config.buttons.secondary, borderRadius: v },
                  outline: { ...config.buttons.outline, borderRadius: v },
                  ghost: { ...config.buttons.ghost, borderRadius: v },
                },
              })
            }
            min={0}
            max={24}
            unit="px"
          />
          <SelectField
            id="btn-hover"
            label={t("buttons.hoverAnimation")}
            value={config.buttons.primary.hoverAnimation}
            onChange={(v) =>
              onChange({
                buttons: {
                  ...config.buttons,
                  primary: {
                    ...config.buttons.primary,
                    hoverAnimation: v as typeof config.buttons.primary.hoverAnimation,
                  },
                },
              })
            }
            options={[
              { value: "none", label: t("buttons.animations.none") },
              { value: "lift", label: t("buttons.animations.lift") },
              { value: "glow", label: t("buttons.animations.glow") },
              { value: "scale", label: t("buttons.animations.scale") },
            ]}
          />
          <SliderField
            id="btn-focus-ring"
            label={t("buttons.focusRing")}
            value={config.buttons.primary.focusRingWidth}
            onChange={(v) =>
              onChange({
                buttons: {
                  primary: { ...config.buttons.primary, focusRingWidth: v },
                  secondary: { ...config.buttons.secondary, focusRingWidth: v },
                  outline: { ...config.buttons.outline, focusRingWidth: v },
                  ghost: { ...config.buttons.ghost, focusRingWidth: v },
                },
              })
            }
            min={0}
            max={4}
            unit="px"
          />
        </CustomizerSectionPanel>
      );

    case "header":
      return (
        <CustomizerSectionPanel title={t("header.title")}>
          <SelectField
            id="logo-position"
            label={t("header.logoPosition")}
            value={config.header.logoPosition}
            onChange={(v) =>
              onChange({
                header: { ...config.header, logoPosition: v as "left" | "center" },
              })
            }
            options={[
              { value: "left", label: t("header.positions.left") },
              { value: "center", label: t("header.positions.center") },
            ]}
          />
          <SelectField
            id="menu-position"
            label={t("header.menuPosition")}
            value={config.header.menuPosition}
            onChange={(v) =>
              onChange({
                header: {
                  ...config.header,
                  menuPosition: v as typeof config.header.menuPosition,
                },
              })
            }
            options={[
              { value: "left", label: t("header.positions.left") },
              { value: "center", label: t("header.positions.center") },
              { value: "right", label: t("header.positions.right") },
            ]}
          />
          <ToggleField
            id="header-search"
            label={t("header.search")}
            checked={config.header.showSearch}
            onChange={(v) => onChange({ header: { ...config.header, showSearch: v } })}
          />
          <ToggleField
            id="header-wishlist"
            label={t("header.wishlist")}
            checked={config.header.showWishlist}
            onChange={(v) => onChange({ header: { ...config.header, showWishlist: v } })}
          />
          <ToggleField
            id="header-cart"
            label={t("header.cart")}
            checked={config.header.showCart}
            onChange={(v) => onChange({ header: { ...config.header, showCart: v } })}
          />
          <ToggleField
            id="header-account"
            label={t("header.account")}
            checked={config.header.showAccount}
            onChange={(v) => onChange({ header: { ...config.header, showAccount: v } })}
          />
          <ToggleField
            id="header-lang"
            label={t("header.languageSwitcher")}
            checked={config.header.showLanguageSwitcher}
            onChange={(v) =>
              onChange({ header: { ...config.header, showLanguageSwitcher: v } })
            }
          />
          <ToggleField
            id="header-currency"
            label={t("header.currencySwitcher")}
            checked={config.header.showCurrencySwitcher}
            onChange={(v) =>
              onChange({ header: { ...config.header, showCurrencySwitcher: v } })
            }
          />
          <ToggleField
            id="header-sticky"
            label={t("header.sticky")}
            checked={config.header.sticky}
            onChange={(v) => onChange({ header: { ...config.header, sticky: v } })}
          />
          <ToggleField
            id="header-transparent"
            label={t("header.transparent")}
            checked={config.header.transparent}
            onChange={(v) => onChange({ header: { ...config.header, transparent: v } })}
          />
          <SliderField
            id="header-height"
            label={t("header.height")}
            value={config.header.height}
            onChange={(v) => onChange({ header: { ...config.header, height: v } })}
            min={48}
            max={96}
            unit="px"
          />
        </CustomizerSectionPanel>
      );

    case "footer":
      return (
        <CustomizerSectionPanel title={t("footer.title")}>
          <ToggleField
            id="footer-newsletter"
            label={t("footer.newsletter")}
            checked={config.footer.showNewsletter}
            onChange={(v) =>
              onChange({ footer: { ...config.footer, showNewsletter: v } })
            }
          />
          <ToggleField
            id="footer-social"
            label={t("footer.socialLinks")}
            checked={config.footer.showSocialLinks}
            onChange={(v) =>
              onChange({ footer: { ...config.footer, showSocialLinks: v } })
            }
          />
          <ToggleField
            id="footer-payments"
            label={t("footer.paymentIcons")}
            checked={config.footer.showPaymentIcons}
            onChange={(v) =>
              onChange({ footer: { ...config.footer, showPaymentIcons: v } })
            }
          />
          <ColorPickerField
            id="footer-bg"
            label={t("footer.backgroundColor")}
            value={config.footer.backgroundColor ?? config.colors.light.surface}
            onChange={(v) =>
              onChange({ footer: { ...config.footer, backgroundColor: v } })
            }
          />
        </CustomizerSectionPanel>
      );

    case "navigation":
      return (
        <CustomizerSectionPanel title={t("navigation.title")}>
          <SelectField
            id="nav-desktop"
            label={t("navigation.desktopStyle")}
            value={config.navigation.desktopStyle}
            onChange={(v) =>
              onChange({
                navigation: {
                  ...config.navigation,
                  desktopStyle: v as typeof config.navigation.desktopStyle,
                },
              })
            }
            options={[
              { value: "horizontal", label: t("navigation.styles.horizontal") },
              { value: "centered", label: t("navigation.styles.centered") },
              { value: "split", label: t("navigation.styles.split") },
            ]}
          />
          <SelectField
            id="nav-mobile"
            label={t("navigation.mobileStyle")}
            value={config.navigation.mobileStyle}
            onChange={(v) =>
              onChange({
                navigation: {
                  ...config.navigation,
                  mobileStyle: v as typeof config.navigation.mobileStyle,
                },
              })
            }
            options={[
              { value: "drawer", label: t("navigation.styles.drawer") },
              { value: "fullscreen", label: t("navigation.styles.fullscreen") },
            ]}
          />
          <SelectField
            id="nav-active"
            label={t("navigation.activeState")}
            value={config.navigation.activeStyle}
            onChange={(v) =>
              onChange({
                navigation: {
                  ...config.navigation,
                  activeStyle: v as typeof config.navigation.activeStyle,
                },
              })
            }
            options={[
              { value: "underline", label: t("navigation.active.underline") },
              { value: "pill", label: t("navigation.active.pill") },
              { value: "bold", label: t("navigation.active.bold") },
            ]}
          />
          <ToggleField
            id="nav-icons"
            label={t("navigation.icons")}
            checked={config.navigation.showIcons}
            onChange={(v) =>
              onChange({ navigation: { ...config.navigation, showIcons: v } })
            }
          />
          <ToggleField
            id="nav-mega"
            label={t("navigation.megaMenu")}
            checked={config.navigation.megaMenuEnabled}
            onChange={(v) =>
              onChange({ navigation: { ...config.navigation, megaMenuEnabled: v } })
            }
            description={t("navigation.megaMenuHint")}
          />
        </CustomizerSectionPanel>
      );

    case "productCard":
      return (
        <CustomizerSectionPanel title={t("productCard.title")}>
          <SelectField
            id="card-ratio"
            label={t("productCard.imageRatio")}
            value={config.productCard.imageRatio}
            onChange={(v) =>
              onChange({
                productCard: {
                  ...config.productCard,
                  imageRatio: v as typeof config.productCard.imageRatio,
                },
              })
            }
            options={[
              { value: "1/1", label: "1:1" },
              { value: "3/4", label: "3:4" },
              { value: "4/3", label: "4:3" },
              { value: "16/9", label: "16:9" },
            ]}
          />
          <SelectField
            id="card-hover"
            label={t("productCard.hoverEffect")}
            value={config.productCard.hoverEffect}
            onChange={(v) =>
              onChange({
                productCard: {
                  ...config.productCard,
                  hoverEffect: v as typeof config.productCard.hoverEffect,
                },
              })
            }
            options={[
              { value: "none", label: t("productCard.effects.none") },
              { value: "lift", label: t("productCard.effects.lift") },
              { value: "zoom", label: t("productCard.effects.zoom") },
              { value: "overlay", label: t("productCard.effects.overlay") },
            ]}
          />
          <SliderField
            id="card-radius"
            label={t("productCard.borderRadius")}
            value={config.productCard.borderRadius}
            onChange={(v) =>
              onChange({ productCard: { ...config.productCard, borderRadius: v } })
            }
            min={0}
            max={24}
            unit="px"
          />
          <ToggleField
            id="card-sale"
            label={t("productCard.saleBadge")}
            checked={config.productCard.showSaleBadge}
            onChange={(v) =>
              onChange({ productCard: { ...config.productCard, showSaleBadge: v } })
            }
          />
          <ToggleField
            id="card-discount"
            label={t("productCard.discountBadge")}
            checked={config.productCard.showDiscountBadge}
            onChange={(v) =>
              onChange({ productCard: { ...config.productCard, showDiscountBadge: v } })
            }
          />
          <ToggleField
            id="card-quickview"
            label={t("productCard.quickView")}
            checked={config.productCard.showQuickView}
            onChange={(v) =>
              onChange({ productCard: { ...config.productCard, showQuickView: v } })
            }
          />
          <ToggleField
            id="card-cart"
            label={t("productCard.addToCart")}
            checked={config.productCard.showAddToCart}
            onChange={(v) =>
              onChange({ productCard: { ...config.productCard, showAddToCart: v } })
            }
          />
          <ToggleField
            id="card-wishlist"
            label={t("productCard.wishlist")}
            checked={config.productCard.showWishlist}
            onChange={(v) =>
              onChange({ productCard: { ...config.productCard, showWishlist: v } })
            }
          />
          <ToggleField
            id="card-rating"
            label={t("productCard.rating")}
            checked={config.productCard.showRating}
            onChange={(v) =>
              onChange({ productCard: { ...config.productCard, showRating: v } })
            }
          />
          <ToggleField
            id="card-stock"
            label={t("productCard.stockStatus")}
            checked={config.productCard.showStockStatus}
            onChange={(v) =>
              onChange({ productCard: { ...config.productCard, showStockStatus: v } })
            }
          />
        </CustomizerSectionPanel>
      );

    case "announcementBar":
      return (
        <CustomizerSectionPanel title={t("announcementBar.title")}>
          <ToggleField
            id="announce-enabled"
            label={t("announcementBar.enabled")}
            checked={config.announcementBar.enabled}
            onChange={(v) =>
              onChange({ announcementBar: { ...config.announcementBar, enabled: v } })
            }
          />
          <div className="space-y-2">
            <label htmlFor="announce-text" className="text-sm font-medium">
              {t("announcementBar.text")}
            </label>
            <textarea
              id="announce-text"
              value={config.announcementBar.text}
              onChange={(e) =>
                onChange({
                  announcementBar: { ...config.announcementBar, text: e.target.value },
                })
              }
              rows={2}
              className="w-full rounded-xl border border-border/60 bg-surface-elevated/50 px-3 py-2 text-sm outline-none focus-visible:border-primary/50 focus-visible:ring-2 focus-visible:ring-primary/20"
            />
          </div>
          <ToggleField
            id="announce-dismiss"
            label={t("announcementBar.dismissible")}
            checked={config.announcementBar.dismissible}
            onChange={(v) =>
              onChange({ announcementBar: { ...config.announcementBar, dismissible: v } })
            }
          />
        </CustomizerSectionPanel>
      );

    case "blog":
      return (
        <CustomizerSectionPanel title={t("blog.title")}>
          <ToggleField
            id="blog-enabled"
            label={t("blog.enabled")}
            checked={config.blog.enabled}
            onChange={(v) => onChange({ blog: { ...config.blog, enabled: v } })}
          />
          <SelectField
            id="blog-layout"
            label={t("blog.layout")}
            value={config.blog.layout}
            onChange={(v) =>
              onChange({ blog: { ...config.blog, layout: v as "grid" | "list" } })
            }
            options={[
              { value: "grid", label: t("blog.layouts.grid") },
              { value: "list", label: t("blog.layouts.list") },
            ]}
          />
        </CustomizerSectionPanel>
      );

    case "checkout":
      return (
        <CustomizerSectionPanel title={t("checkout.title")}>
          <SelectField
            id="checkout-layout"
            label={t("checkout.layout")}
            value={config.checkout.layout}
            onChange={(v) =>
              onChange({
                checkout: { ...config.checkout, layout: v as "single" | "multi-step" },
              })
            }
            options={[
              { value: "single", label: t("checkout.layouts.single") },
              { value: "multi-step", label: t("checkout.layouts.multiStep") },
            ]}
          />
          <ToggleField
            id="checkout-trust"
            label={t("checkout.trustBadges")}
            checked={config.checkout.showTrustBadges}
            onChange={(v) =>
              onChange({ checkout: { ...config.checkout, showTrustBadges: v } })
            }
          />
        </CustomizerSectionPanel>
      );

    case "animations":
      return (
        <CustomizerSectionPanel title={t("animations.title")}>
          <SelectField
            id="anim-page"
            label={t("animations.pageTransition")}
            value={config.animations.pageTransition}
            onChange={(v) =>
              onChange({
                animations: {
                  ...config.animations,
                  pageTransition: v as typeof config.animations.pageTransition,
                },
              })
            }
            options={[
              { value: "none", label: t("animations.types.none") },
              { value: "fade", label: t("animations.types.fade") },
              { value: "slide", label: t("animations.types.slide") },
              { value: "scale", label: t("animations.types.scale") },
            ]}
          />
          <SelectField
            id="anim-card"
            label={t("animations.cardAnimation")}
            value={config.animations.cardAnimation}
            onChange={(v) =>
              onChange({
                animations: {
                  ...config.animations,
                  cardAnimation: v as typeof config.animations.cardAnimation,
                },
              })
            }
            options={[
              { value: "none", label: t("animations.types.none") },
              { value: "fade-up", label: t("animations.types.fadeUp") },
              { value: "stagger", label: t("animations.types.stagger") },
            ]}
          />
          <ToggleField
            id="anim-hover"
            label={t("animations.hoverEffects")}
            checked={config.animations.hoverEffects}
            onChange={(v) =>
              onChange({ animations: { ...config.animations, hoverEffects: v } })
            }
          />
          <ToggleField
            id="anim-reduced"
            label={t("animations.reducedMotion")}
            checked={config.animations.reducedMotionRespect}
            onChange={(v) =>
              onChange({ animations: { ...config.animations, reducedMotionRespect: v } })
            }
          />
        </CustomizerSectionPanel>
      );

    case "customCss":
      return (
        <CustomizerSectionPanel title={t("customCss.title")}>
          <textarea
            id="custom-css"
            value={config.customCss}
            onChange={(e) => onChange({ customCss: e.target.value })}
            rows={16}
            spellCheck={false}
            dir="ltr"
            className="w-full rounded-xl border border-border/60 bg-slate-950 px-3 py-2 font-mono text-xs text-emerald-400 outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
            aria-label={t("customCss.title")}
          />
          <p className="text-xs text-muted-foreground">{t("customCss.hint")}</p>
        </CustomizerSectionPanel>
      );

    case "customJs":
      return (
        <CustomizerSectionPanel title={t("customJs.title")}>
          <textarea
            id="custom-js"
            value={config.customJs}
            onChange={(e) => onChange({ customJs: e.target.value })}
            rows={10}
            spellCheck={false}
            dir="ltr"
            className="w-full rounded-xl border border-border/60 bg-slate-950 px-3 py-2 font-mono text-xs text-amber-300 outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
            aria-label={t("customJs.title")}
          />
          <p className="text-xs text-muted-foreground">{t("customJs.hint")}</p>
        </CustomizerSectionPanel>
      );

    default:
      return null;
  }
}
