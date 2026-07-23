import { getTranslations } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { PageContainer } from "@/shared/ui/page-container";
import { PageHeader } from "@/shared/ui/page-header";
import { AdminOverview } from "@/features/admin/ui/admin-overview";
import { getPlatformAnalytics } from "@/features/admin/lib/queries";

export default async function AdminAnalyticsPage() {
  const [t, analytics] = await Promise.all([
    getTranslations("admin"), getPlatformAnalytics(await createSupabaseServerClient()),
  ]);
  return (
    <PageContainer>
      <PageHeader title={t("nav.analytics")} description={t("subtitle")} />
      <AdminOverview analytics={analytics} labels={{
        stores: t("overview.stores"), activeStores: t("overview.activeStores"),
        users: t("overview.users"), newUsers: t("overview.newUsers"),
        orders: t("overview.orders"), gmv: t("overview.gmv"),
        subscriptions: t("overview.subscriptions"), pastDue: t("overview.pastDue"),
      }} />
    </PageContainer>
  );
}
