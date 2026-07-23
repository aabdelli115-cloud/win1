import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import { PageContainer } from "@/shared/ui/page-container";
import { DEFAULT_PAGE_SIZE } from "@/features/pages/lib/constants";
import { listLandingPages } from "@/features/pages/lib/queries";
import type {
  LandingPageStatus,
  PageSortDirection,
  PageSortField,
} from "@/features/pages/lib/types";
import { PagesListClient } from "@/features/pages/ui/pages-list-client";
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
  return { title: t("dashboard.pages") };
}

export default async function PagesListPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const sp = await searchParams;
  const search = first(sp.q) ?? "";
  const status =
    (first(sp.status) as LandingPageStatus | "all" | undefined) ?? "all";
  const sortBy = (first(sp.sortBy) as PageSortField | undefined) ?? "updated_at";
  const sortDir = (first(sp.sortDir) as PageSortDirection | undefined) ?? "desc";
  const page = Math.max(1, Number.parseInt(first(sp.page) ?? "1", 10) || 1);
  const pageSize =
    Number.parseInt(first(sp.pageSize) ?? String(DEFAULT_PAGE_SIZE), 10) ||
    DEFAULT_PAGE_SIZE;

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

  const result = await listLandingPages(supabase, store!.id, {
    search,
    status,
    sortBy,
    sortDir,
    page,
    pageSize,
  });

  return (
    <PageContainer>
      <PagesListClient
        initial={result}
        storeSlug={store!.slug}
        locale={locale}
        query={{ search, status, sortBy, sortDir, page, pageSize }}
      />
    </PageContainer>
  );
}
