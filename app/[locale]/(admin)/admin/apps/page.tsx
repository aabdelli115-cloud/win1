import { getTranslations } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { PageContainer } from "@/shared/ui/page-container";
import { PageHeader } from "@/shared/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { listMarketplaceAppsForAdmin } from "@/features/admin/lib/control-center";
import { setMarketplaceAppVisibilityAction } from "@/features/admin/actions/control-center-actions";

export default async function AdminAppsPage() {
  const [t, apps] = await Promise.all([
    getTranslations("admin"),
    listMarketplaceAppsForAdmin(await createSupabaseServerClient()),
  ]);
  return (
    <PageContainer>
      <PageHeader title={t("nav.apps")} description={t("subtitle")} />
      {apps.length === 0 ? (
        <EmptyState title={t("empty")} />
      ) : (
        <div className="border-border/60 overflow-hidden rounded-2xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("table.name")}</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Pricing</TableHead>
                <TableHead>{t("table.status")}</TableHead>
                <TableHead className="text-end">{t("table.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {apps.map((app) => (
                <TableRow key={app.id}>
                  <TableCell>
                    <p className="font-medium">{app.name}</p>
                    <p className="text-muted-foreground text-xs">{app.slug}</p>
                  </TableCell>
                  <TableCell>{app.category}</TableCell>
                  <TableCell>{app.pricing_type}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        app.visibility === "public" ? "success" : "secondary"
                      }
                    >
                      {app.visibility}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-end">
                    <form
                      action={async () => {
                        "use server";
                        await setMarketplaceAppVisibilityAction(
                          app.id,
                          app.visibility === "public" ? "private" : "public",
                        );
                      }}
                    >
                      <Button type="submit" size="sm" variant="outline">
                        {app.visibility === "public" ? "Hide" : "Publish"}
                      </Button>
                    </form>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </PageContainer>
  );
}
