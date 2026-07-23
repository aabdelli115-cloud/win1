import { getTranslations } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { PageContainer } from "@/shared/ui/page-container";
import { PageHeader } from "@/shared/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listAdminStores } from "@/features/admin/lib/queries";
import { updateStoreAdminAction } from "@/features/admin/actions/admin-actions";

export default async function AdminStoresPage() {
  const [t, stores] = await Promise.all([
    getTranslations("admin"),
    listAdminStores(await createSupabaseServerClient()),
  ]);

  return (
    <PageContainer>
      <PageHeader title={t("nav.stores")} description={t("subtitle")} />
      {stores.length === 0 ? <EmptyState title={t("empty")} /> : (
        <div className="overflow-hidden rounded-2xl border border-border/60">
          <Table>
            <TableHeader><TableRow>
              <TableHead>{t("table.name")}</TableHead><TableHead>{t("table.owner")}</TableHead>
              <TableHead>{t("table.status")}</TableHead><TableHead>{t("table.plan")}</TableHead>
              <TableHead>{t("table.created")}</TableHead><TableHead className="text-end">{t("table.actions")}</TableHead>
            </TableRow></TableHeader>
            <TableBody>{stores.map((store) => (
              <TableRow key={store.id}>
                <TableCell><p className="font-medium">{store.name}</p><p className="text-xs text-muted-foreground">{store.slug}</p></TableCell>
                <TableCell>{store.ownerEmail ?? "—"}</TableCell>
                <TableCell><Badge variant={store.status === "active" ? "success" : "warning"}>{store.status}</Badge></TableCell>
                <TableCell>{store.plan}</TableCell>
                <TableCell>{new Intl.DateTimeFormat().format(new Date(store.createdAt))}</TableCell>
                <TableCell className="text-end">
                  <form action={async () => {
                    "use server";
                    await updateStoreAdminAction(store.id, { status: store.status === "suspended" ? "active" : "suspended" });
                  }}>
                    <Button type="submit" variant="outline" size="sm">{store.status === "suspended" ? t("actions.activate") : t("actions.suspend")}</Button>
                  </form>
                </TableCell>
              </TableRow>
            ))}</TableBody>
          </Table>
        </div>
      )}
    </PageContainer>
  );
}
