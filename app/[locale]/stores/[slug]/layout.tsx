import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getStoreBySlug } from "@/infrastructure/store/get-store-by-slug";
import { loadStorefrontTheme } from "@/features/theme/lib/storefront-theme";
import { createDefaultThemeConfig } from "@/features/theme/lib/presets";
import { StorefrontShell } from "@/features/storefront/ui/layout/storefront-shell";
import { isRtlLocale, type Locale } from "@/shared/i18n/config";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string; slug: string }>;
};

export default async function StoreLayout({ children, params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const supabase = await createSupabaseServerClient();
  const store = await getStoreBySlug(supabase, slug);

  if (!store || store.status !== "active") {
    notFound();
  }

  const themeContext = await loadStorefrontTheme(supabase, store.id, {
    rtl: isRtlLocale(locale as Locale),
    storeName: store.name,
  });

  const baseConfig = themeContext?.config ?? createDefaultThemeConfig("modern");
  const config = store.logo_url && !baseConfig.branding.logoUrl
    ? {
        ...baseConfig,
        branding: { ...baseConfig.branding, logoUrl: store.logo_url },
      }
    : baseConfig;

  return (
    <StorefrontShell
      storeSlug={store.slug}
      storeName={store.name}
      logoUrl={store.logo_url}
      config={config}
      locale={locale as Locale}
    >
      {children}
    </StorefrontShell>
  );
}
