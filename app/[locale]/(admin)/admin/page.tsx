import { getTranslations } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { PageContainer } from "@/shared/ui/page-container";
import { PageHeader } from "@/shared/ui/page-header";
import { getPlatformAnalytics } from "@/features/admin/lib/queries";
import { AdminOverview } from "@/features/admin/ui/admin-overview";

export default async function AdminDashboardPage() {
  const t = await getTranslations("admin");
  const analytics = await getPlatformAnalytics(await createSupabaseServerClient());

  return (
    <PageContainer>
      <PageHeader title={t("title")} description={t("subtitle")} />
      <AdminOverview
        analytics={analytics}
        labels={{
          stores: t("overview.stores"),
          activeStores: t("overview.activeStores"),
          users: t("overview.users"),
          newUsers: t("overview.newUsers"),
          orders: t("overview.orders"),
          gmv: t("overview.gmv"),
          subscriptions: t("overview.subscriptions"),
          pastDue: t("overview.pastDue"),
        }}
      />
    </PageContainer>
  );
}
