"use client";

import type { ReactNode } from "react";
import type { ThemeConfig } from "@/features/theme/lib/types";
import { isRtlLocale, type Locale } from "@/shared/i18n/config";
import { AnnouncementBar } from "@/features/storefront/ui/layout/announcement-bar";
import { StorefrontFooter } from "@/features/storefront/ui/layout/storefront-footer";
import { StorefrontHeader } from "@/features/storefront/ui/layout/storefront-header";
import { StorefrontThemeStyles } from "@/features/storefront/ui/layout/storefront-theme-styles";
import { StorefrontShoppingProvider } from "@/features/storefront/ui/providers/storefront-shopping-provider";

type StorefrontShellProps = {
  storeSlug: string;
  storeName: string;
  logoUrl?: string | null;
  config: ThemeConfig;
  locale: Locale;
  children: ReactNode;
};

export function StorefrontShell({
  storeSlug,
  storeName,
  logoUrl,
  config,
  locale,
  children,
}: StorefrontShellProps) {
  const rtl = isRtlLocale(locale);
  const localeTag = locale === "ar" ? "ar-DZ" : locale;

  return (
    <StorefrontShoppingProvider storeSlug={storeSlug} localeTag={localeTag}>
      <div className="storefront-root flex min-h-screen flex-col" dir={rtl ? "rtl" : "ltr"}>
        <StorefrontThemeStyles config={config} storeName={storeName} rtl={rtl} />
        <a
          href="#storefront-main"
          className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--theme-primary)] focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        <AnnouncementBar config={config} />
        <StorefrontHeader
          storeSlug={storeSlug}
          storeName={storeName}
          logoUrl={logoUrl}
          config={config}
          localeTag={localeTag}
        />
        <main id="storefront-main" className="flex-1">
          {children}
        </main>
        <StorefrontFooter storeSlug={storeSlug} storeName={storeName} config={config} />
      </div>
    </StorefrontShoppingProvider>
  );
}
