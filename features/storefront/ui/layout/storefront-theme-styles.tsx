"use client";

import type { ThemeConfig } from "@/features/theme/lib/types";
import {
  googleFontsUrl,
  resolveColorMode,
  themeConfigToCssVariables,
} from "@/features/theme/lib/css-variables";

type StorefrontThemeStylesProps = {
  config: ThemeConfig;
  storeName: string;
  rtl?: boolean;
};

export function StorefrontThemeStyles({
  config,
  storeName,
  rtl = false,
}: StorefrontThemeStylesProps) {
  const colorMode = resolveColorMode(config);
  const cssVars = themeConfigToCssVariables(config, {
    colorMode,
    viewport: "desktop",
    storeName,
  });
  const fontsUrl = googleFontsUrl(config, rtl);

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link rel="stylesheet" href={fontsUrl} />
      <style>{`
        .storefront-root {
          background: var(--theme-background);
          color: var(--theme-text);
          font-family: var(--theme-font-body);
          font-size: var(--theme-font-size-base);
          line-height: var(--theme-line-height);
          letter-spacing: var(--theme-letter-spacing);
        }
        .storefront-root h1,
        .storefront-root h2,
        .storefront-root h3 {
          font-family: var(--theme-font-heading);
          font-weight: var(--theme-heading-weight);
        }
        .storefront-btn-primary {
          font-family: var(--theme-font-button);
          font-weight: var(--theme-button-weight);
          border-radius: var(--theme-btn-radius);
          padding: var(--theme-btn-primary-py) var(--theme-btn-primary-px);
          background: var(--theme-primary);
          color: #fff;
          border: none;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .storefront-btn-primary:hover:not(:disabled) {
          transform: var(--theme-btn-hover-transform);
        }
        .storefront-btn-primary:focus-visible {
          outline: 2px solid var(--theme-primary);
          outline-offset: 2px;
        }
        .storefront-btn-primary:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }
        .storefront-card {
          background: var(--theme-card);
          border: 1px solid var(--theme-border);
          border-radius: var(--theme-product-card-radius);
        }
        .storefront-product-image {
          padding-bottom: var(--theme-product-image-padding);
          background: var(--theme-surface);
        }
        .storefront-header {
          height: var(--theme-header-height);
          background: var(--theme-card);
          border-bottom: 1px solid var(--theme-border);
        }
        .storefront-header-sticky {
          position: sticky;
          top: 0;
          z-index: 40;
          backdrop-filter: blur(12px);
          background: color-mix(in srgb, var(--theme-card) 92%, transparent);
        }
      `}</style>
      {config.customCss ? <style>{config.customCss}</style> : null}
      <style>{`:root { ${Object.entries(cssVars)
        .map(([k, v]) => `${k}: ${v};`)
        .join(" ")} }`}</style>
    </>
  );
}
