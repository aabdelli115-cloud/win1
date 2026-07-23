"use client";

import { useMemo } from "react";
import {
  Heart,
  Menu,
  Search,
  ShoppingCart,
  Star,
  User,
} from "lucide-react";
import { cn } from "@/shared/lib/utils";
import {
  googleFontsUrl,
  resolveColorMode,
  themeConfigToCssVariables,
} from "@/features/theme/lib/css-variables";
import { PREVIEW_SAMPLE_PRODUCTS } from "@/features/theme/lib/constants";
import type { ThemeConfig, ViewportMode } from "@/features/theme/lib/types";

type ThemePreviewRendererProps = {
  config: ThemeConfig;
  storeName: string;
  viewport: ViewportMode;
  rtl?: boolean;
};

export function ThemePreviewRenderer({
  config,
  storeName,
  viewport,
  rtl = false,
}: ThemePreviewRendererProps) {
  const colorMode = resolveColorMode(config);
  const cssVars = useMemo(
    () => themeConfigToCssVariables(config, { colorMode, viewport, storeName }),
    [config, colorMode, viewport, storeName],
  );

  const fontsUrl = googleFontsUrl(config, rtl);
  const columns = Number(cssVars["--theme-product-columns"] ?? 4);
  const copyright = config.footer.copyrightText
    .replace("{year}", String(new Date().getFullYear()))
    .replace("{storeName}", storeName);

  return (
    <div
      className="theme-preview-root min-h-full overflow-hidden"
      style={cssVars as React.CSSProperties}
      dir={rtl ? "rtl" : "ltr"}
    >
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link rel="stylesheet" href={fontsUrl} />

      <style>{`
        .theme-preview-root {
          background: var(--theme-background);
          color: var(--theme-text);
          font-family: var(--theme-font-body);
          font-size: var(--theme-font-size-base);
          line-height: var(--theme-line-height);
          letter-spacing: var(--theme-letter-spacing);
        }
        .theme-preview-root h1, .theme-preview-root h2, .theme-preview-root h3 {
          font-family: var(--theme-font-heading);
          font-weight: var(--theme-heading-weight);
        }
        .theme-preview-btn {
          font-family: var(--theme-font-button);
          font-weight: var(--theme-button-weight);
          border-radius: var(--theme-btn-radius);
          padding: var(--theme-btn-primary-py) var(--theme-btn-primary-px);
          background: var(--theme-primary);
          color: #fff;
          border: none;
          cursor: pointer;
          transition: transform 0.2s;
        }
        .theme-preview-btn:hover {
          transform: var(--theme-btn-hover-transform);
        }
        .theme-preview-card {
          background: var(--theme-card);
          border: 1px solid var(--theme-border);
          border-radius: var(--theme-product-card-radius);
          overflow: hidden;
        }
        .theme-preview-card:hover {
          ${config.productCard.hoverEffect === "lift" ? "transform: translateY(-4px); box-shadow: 0 8px 24px rgba(0,0,0,0.08);" : ""}
          ${config.productCard.hoverEffect === "zoom" ? "" : ""}
        }
        .theme-preview-card-image {
          padding-bottom: var(--theme-product-image-padding);
          background: var(--theme-surface);
          position: relative;
        }
        .theme-preview-header {
          height: var(--theme-header-height);
          background: ${config.header.transparent ? "transparent" : "var(--theme-card)"};
          border-bottom: 1px solid var(--theme-border);
          ${config.header.sticky ? "position: sticky; top: 0; z-index: 10;" : ""}
        }
      `}</style>

      {config.customCss ? <style>{config.customCss}</style> : null}

      {config.announcementBar.enabled && config.header.showAnnouncementBar ? (
        <div
          className="flex items-center justify-center px-4 py-2 text-center text-xs font-medium"
          style={{
            background: "var(--theme-announcement-bg)",
            color: "var(--theme-announcement-text)",
          }}
        >
          {config.announcementBar.text}
        </div>
      ) : null}

      <header className="theme-preview-header flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          {viewport === "mobile" ? (
            <Menu className="h-5 w-5" style={{ color: "var(--theme-text)" }} />
          ) : null}
          {config.branding.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={config.branding.logoUrl} alt={storeName} className="h-8 max-w-[120px] object-contain" />
          ) : (
            <span
              className="text-sm font-bold"
              style={{
                fontFamily: "var(--theme-font-heading)",
                order: config.header.logoPosition === "center" ? 0 : undefined,
              }}
            >
              {storeName}
            </span>
          )}
        </div>

        {viewport !== "mobile" ? (
          <nav className="hidden items-center gap-5 text-xs md:flex">
            {config.navigation.items.slice(0, 4).map((item) => (
              <span
                key={item.id}
                className={cn(
                  item.label === "Shop" && config.navigation.activeStyle === "underline"
                    ? "border-b-2 border-[var(--theme-primary)]"
                    : "",
                  item.label === "Shop" && config.navigation.activeStyle === "bold"
                    ? "font-bold"
                    : "",
                )}
                style={{ color: "var(--theme-muted-text)" }}
              >
                {item.label}
              </span>
            ))}
          </nav>
        ) : null}

        <div className="flex items-center gap-2">
          {config.header.showSearch ? (
            <Search className="h-4 w-4" style={{ color: "var(--theme-muted-text)" }} />
          ) : null}
          {config.header.showWishlist ? (
            <Heart className="h-4 w-4" style={{ color: "var(--theme-muted-text)" }} />
          ) : null}
          {config.header.showCart ? (
            <ShoppingCart className="h-4 w-4" style={{ color: "var(--theme-muted-text)" }} />
          ) : null}
          {config.header.showAccount ? (
            <User className="h-4 w-4" style={{ color: "var(--theme-muted-text)" }} />
          ) : null}
        </div>
      </header>

      <section className="px-4 py-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold" style={{ color: "var(--theme-text)" }}>
            {storeName}
          </h1>
          <p className="mt-2 text-sm" style={{ color: "var(--theme-muted-text)" }}>
            Discover our latest collection
          </p>
          <button type="button" className="theme-preview-btn mt-4 text-sm">
            Shop Now
          </button>
        </div>

        <div
          className="grid gap-4"
          style={{
            gridTemplateColumns: `repeat(${Math.min(columns, viewport === "mobile" ? 2 : columns)}, minmax(0, 1fr))`,
          }}
        >
          {PREVIEW_SAMPLE_PRODUCTS.slice(0, viewport === "mobile" ? 2 : columns).map(
            (product) => (
              <article key={product.id} className="theme-preview-card">
                <div className="theme-preview-card-image">
                  {product.badge && config.productCard.showSaleBadge ? (
                    <span
                      className="absolute start-2 top-2 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase"
                      style={{ background: "var(--theme-error)", color: "#fff" }}
                    >
                      Sale
                    </span>
                  ) : null}
                </div>
                <div className="space-y-1 p-3">
                  <h3 className="line-clamp-2 text-xs font-medium">{product.name}</h3>
                  {config.productCard.showRating ? (
                    <div className="flex items-center gap-1">
                      <Star
                        className="h-3 w-3 fill-current"
                        style={{ color: "var(--theme-warning)" }}
                      />
                      <span className="text-[10px]" style={{ color: "var(--theme-muted-text)" }}>
                        {product.rating}
                      </span>
                    </div>
                  ) : null}
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold" style={{ color: "var(--theme-primary)" }}>
                      {(product.price / 100).toFixed(0)} DZD
                    </span>
                    {product.compareAt ? (
                      <span
                        className="text-[10px] line-through"
                        style={{ color: "var(--theme-muted-text)" }}
                      >
                        {(product.compareAt / 100).toFixed(0)} DZD
                      </span>
                    ) : null}
                  </div>
                  {config.productCard.showStockStatus ? (
                    <span
                      className="text-[10px]"
                      style={{
                        color: product.inStock ? "var(--theme-success)" : "var(--theme-error)",
                      }}
                    >
                      {product.inStock ? "In stock" : "Out of stock"}
                    </span>
                  ) : null}
                  {config.productCard.showAddToCart ? (
                    <button
                      type="button"
                      className="theme-preview-btn mt-1 w-full text-[10px]"
                      disabled={!product.inStock}
                    >
                      Add to Cart
                    </button>
                  ) : null}
                </div>
              </article>
            ),
          )}
        </div>
      </section>

      <footer
        className="mt-auto px-4 py-6"
        style={{ background: "var(--theme-footer-bg)" }}
      >
        <div
          className="grid gap-4 text-xs"
          style={{
            gridTemplateColumns:
              viewport === "mobile" ? "1fr" : `repeat(${config.footer.columns.length}, 1fr)`,
          }}
        >
          {config.footer.columns.map((col) => (
            <div key={col.id}>
              <h4 className="mb-2 font-semibold">{col.title}</h4>
              <ul className="space-y-1" style={{ color: "var(--theme-muted-text)" }}>
                {col.links.map((link) => (
                  <li key={link.href}>{link.label}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {config.footer.showNewsletter ? (
          <div className="mt-4 flex gap-2">
            <input
              type="email"
              placeholder="Email"
              className="flex-1 rounded-lg border px-3 py-1.5 text-xs"
              style={{
                borderColor: "var(--theme-border)",
                background: "var(--theme-card)",
              }}
              readOnly
            />
            <button type="button" className="theme-preview-btn text-xs">
              Subscribe
            </button>
          </div>
        ) : null}
        <p
          className="mt-4 text-center text-[10px]"
          style={{ color: "var(--theme-muted-text)" }}
        >
          {copyright}
        </p>
      </footer>
    </div>
  );
}
