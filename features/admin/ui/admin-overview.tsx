import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PlatformAnalytics } from "@/features/admin/lib/types";

type Props = {
  analytics: PlatformAnalytics;
  labels: {
    stores: string;
    activeStores: string;
    users: string;
    newUsers: string;
    orders: string;
    gmv: string;
    subscriptions: string;
    pastDue: string;
  };
};

export function AdminOverview({ analytics, labels }: Props) {
  const cards = [
    [labels.stores, analytics.stores.total, labels.activeStores, analytics.stores.active],
    [labels.users, analytics.users.total, labels.newUsers, analytics.users.newThisMonth],
    [labels.orders, analytics.commerce.orders, labels.gmv, `${analytics.commerce.gmv} ${analytics.commerce.currency}`],
    [labels.subscriptions, analytics.subscriptions.active, labels.pastDue, analytics.subscriptions.pastDue],
  ] as const;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(([title, value, detailLabel, detail]) => (
        <Card key={title}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold tracking-tight">{value}</p>
            <p className="mt-2 text-xs text-muted-foreground">{detailLabel}: {detail}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
