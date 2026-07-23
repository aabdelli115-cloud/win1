import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import { PageContainer } from "@/shared/ui/page-container";
import { localeRedirect } from "@/shared/i18n/server-redirect";
import {
  DEFAULT_MARKETPLACE_PAGE_SIZE,
} from "@/features/apps/lib/constants";
import type {
  MarketplaceAppCategory,
  MarketplaceSortOption,
} from "@/features/apps/lib/types";
import {
  MarketplaceHomeClient,
  getMarketplaceOverview,
  listMarketplaceApps,
} from "@/features/apps";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return { title: t("dashboard.apps") };
}

export default async function AppsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const sp = await searchParams;
  const search = first(sp.q) ?? "";
  const category =
    (first(sp.category) as MarketplaceAppCategory | "all" | undefined) ?? "all";
  const sort = (first(sp.sort) as MarketplaceSortOption | undefined) ?? "featured";
  const page = Math.max(1, Number.parseInt(first(sp.page) ?? "1", 10) || 1);
  const pageSize =
    Number.parseInt(first(sp.pageSize) ?? String(DEFAULT_MARKETPLACE_PAGE_SIZE), 10) ||
    DEFAULT_MARKETPLACE_PAGE_SIZE;

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    await localeRedirect("/login");
  }

  const store = await getMerchantStore(supabase, user!.id);

  if (!store) {
    await localeRedirect("/onboarding");
  }

  const [result, overview] = await Promise.all([
    listMarketplaceApps(supabase, store!.id, {
      search,
      category,
      sort,
      page,
      pageSize,
    }),
    getMarketplaceOverview(supabase, store!.id),
  ]);

  return (
    <PageContainer>
      <MarketplaceHomeClient
        initial={result}
        overview={overview}
        query={{ search, category, sort, page, pageSize }}
      />
    </PageContainer>
  );
}
