import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import { PageContainer } from "@/shared/ui/page-container";
import { DEFAULT_ORDER_PAGE_SIZE } from "@/features/orders/lib/constants";
import type {
  DateRangePreset,
  OrderStatus,
  PaymentMethod,
} from "@/features/orders/lib/constants";
import { listOrders } from "@/features/orders/lib/queries";
import { OrdersListClient } from "@/features/orders/ui/orders-list-client";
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
  return { title: t("dashboard.orders") };
}

export default async function OrdersPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const sp = await searchParams;
  const search = first(sp.q) ?? "";
  const status = (first(sp.status) as OrderStatus | "all" | undefined) ?? "all";
  const dateRange =
    (first(sp.date) as DateRangePreset | undefined) ?? "all";
  const paymentMethod =
    (first(sp.payment) as PaymentMethod | "all" | undefined) ?? "all";
  const province = first(sp.province) ?? "all";
  const deliveryCompany = first(sp.delivery) ?? "all";
  const page = Math.max(1, Number.parseInt(first(sp.page) ?? "1", 10) || 1);
  const pageSize =
    Number.parseInt(first(sp.pageSize) ?? String(DEFAULT_ORDER_PAGE_SIZE), 10) ||
    DEFAULT_ORDER_PAGE_SIZE;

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

  const result = await listOrders(supabase, store!.id, {
    search,
    status,
    dateRange,
    paymentMethod,
    province,
    deliveryCompany,
    page,
    pageSize,
  });

  return (
    <PageContainer>
      <OrdersListClient
        initial={result}
        locale={locale}
        query={{
          search,
          status,
          dateRange,
          paymentMethod,
          province,
          deliveryCompany,
          page,
          pageSize,
        }}
      />
    </PageContainer>
  );
}
