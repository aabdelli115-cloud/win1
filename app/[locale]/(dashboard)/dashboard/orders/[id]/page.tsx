import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import { PageContainer } from "@/shared/ui/page-container";
import { getOrderById } from "@/features/orders/lib/queries";
import { OrderDetailClient } from "@/features/orders/ui/order-detail-client";
import { localeRedirect } from "@/shared/i18n/server-redirect";

type Props = {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  const t = await getTranslations({ locale, namespace: "orders" });

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { title: t("detail.fallbackTitle") };
  }

  const store = await getMerchantStore(supabase, user.id);
  if (!store) {
    return { title: t("detail.fallbackTitle") };
  }

  const order = await getOrderById(supabase, store.id, id);

  return {
    title: order
      ? t("detail.pageTitle", { orderNumber: order.order_number })
      : t("detail.fallbackTitle"),
  };
}

export default async function OrderDetailPage({ params, searchParams }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const sp = await searchParams;
  const printOnLoad = first(sp.print) === "1";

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

  const order = await getOrderById(supabase, store!.id, id);

  if (!order) {
    notFound();
  }

  return (
    <PageContainer>
      <OrderDetailClient
        order={order}
        locale={locale}
        printOnLoad={printOnLoad}
      />
    </PageContainer>
  );
}
