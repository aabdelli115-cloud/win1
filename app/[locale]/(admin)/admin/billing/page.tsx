import { getTranslations } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { PageContainer } from "@/shared/ui/page-container";
import { PageHeader } from "@/shared/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listAdminSubscriptions, listBillingPlans } from "@/features/admin/lib/queries";
import { updateSubscriptionAdminAction } from "@/features/admin/actions/admin-actions";

export default async function AdminBillingPage() {
  const client = await createSupabaseServerClient();
  const [t, plans, subscriptions] = await Promise.all([
    getTranslations("admin"), listBillingPlans(client), listAdminSubscriptions(client),
  ]);
  return (
    <PageContainer>
      <PageHeader title={t("nav.billing")} description={t("subtitle")} />
      <section className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => <div key={plan.id} className="rounded-2xl border border-border/60 bg-card p-5">
          <p className="font-semibold">{plan.name}</p><p className="mt-1 text-sm text-muted-foreground">{plan.code}</p>
          <p className="mt-4 text-xl font-semibold">{plan.amountMinor} {plan.currency}<span className="text-sm font-normal"> / {plan.intervalUnit}</span></p>
        </div>)}
      </section>
      {subscriptions.length === 0 ? <EmptyState title={t("empty")} /> : <div className="overflow-hidden rounded-2xl border border-border/60">
        <Table><TableHeader><TableRow>
          <TableHead>{t("table.name")}</TableHead><TableHead>{t("table.plan")}</TableHead>
          <TableHead>{t("table.status")}</TableHead><TableHead>{t("table.periodEnd")}</TableHead>
          <TableHead className="text-end">{t("table.actions")}</TableHead>
        </TableRow></TableHeader><TableBody>{subscriptions.map((subscription) => <TableRow key={subscription.id}>
          <TableCell>{subscription.storeName}</TableCell><TableCell>{subscription.planName}</TableCell>
          <TableCell><Badge variant={subscription.status === "active" ? "success" : "warning"}>{subscription.status}</Badge></TableCell>
          <TableCell>{subscription.currentPeriodEnd ? new Intl.DateTimeFormat().format(new Date(subscription.currentPeriodEnd)) : "—"}</TableCell>
          <TableCell className="text-end"><form action={async () => {
            "use server";
            await updateSubscriptionAdminAction(subscription.id, subscription.status === "paused" ? "active" : "paused");
          }}>
            <Button type="submit" size="sm" variant="outline">{subscription.status === "paused" ? t("actions.activate") : t("actions.pause")}</Button>
          </form></TableCell>
        </TableRow>)}</TableBody></Table>
      </div>}
    </PageContainer>
  );
}
