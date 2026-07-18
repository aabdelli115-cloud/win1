import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import {
  buildStorePreviewUrl,
} from "@/infrastructure/store/urls";
import { PageContainer } from "@/shared/ui/page-container";
import { DEFAULT_PRODUCT_PAGE_SIZE } from "@/features/products/lib/constants";
import { listProducts } from "@/features/products/lib/queries";
import type {
  ProductSortDirection,
  ProductSortField,
  ProductStatus,
  ViewMode,
} from "@/features/products/lib/types";
import { ProductsListClient } from "@/features/products/ui/products-list-client";
import { localeRedirect } from "@/shared/i18n/server-redirect";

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
  return { title: t("dashboard.products") };
}

export default async function ProductsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const sp = await searchParams;
  const search = first(sp.q) ?? "";
  const status = (first(sp.status) as ProductStatus | "all" | undefined) ?? "all";
  const category = first(sp.category) ?? "all";
  const stock =
    (first(sp.stock) as
      | "all"
      | "in_stock"
      | "low_stock"
      | "out_of_stock"
      | undefined) ?? "all";
  const sortBy = (first(sp.sortBy) as ProductSortField | undefined) ?? "created_at";
  const sortDir = (first(sp.sortDir) as ProductSortDirection | undefined) ?? "desc";
  const page = Math.max(1, Number.parseInt(first(sp.page) ?? "1", 10) || 1);
  const pageSize =
    Number.parseInt(first(sp.pageSize) ?? String(DEFAULT_PRODUCT_PAGE_SIZE), 10) ||
    DEFAULT_PRODUCT_PAGE_SIZE;
  const view = (first(sp.view) as ViewMode | undefined) ?? "table";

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

  const result = await listProducts(supabase, store!.id, {
    search,
    status,
    category,
    stock,
    sortBy,
    sortDir,
    page,
    pageSize,
  });

  return (
    <PageContainer>
      <ProductsListClient
        initial={result}
        storeSlug={store!.slug}
        previewBaseUrl={buildStorePreviewUrl(store!.slug)}
        locale={locale}
        query={{
          search,
          status,
          category,
          stock,
          sortBy,
          sortDir,
          page,
          pageSize,
          view,
        }}
      />
    </PageContainer>
  );
}
