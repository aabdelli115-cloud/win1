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
import { listPromotions } from "@/features/admin/lib/control-center";
import { setPromotionStatusAction } from "@/features/admin/actions/control-center-actions";

export default async function AdminPromotionsPage() {
  const [t, promotions] = await Promise.all([
    getTranslations("admin"),
    listPromotions(await createSupabaseServerClient()),
  ]);
  return (
    <PageContainer>
      <PageHeader title={t("nav.promotions")} description={t("subtitle")} />
      {promotions.length === 0 ? (
        <EmptyState title={t("empty")} />
      ) : (
        <div className="border-border/60 overflow-hidden rounded-2xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("table.name")}</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>{t("table.status")}</TableHead>
                <TableHead className="text-end">{t("table.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {promotions.map((promotion) => (
                <TableRow key={promotion.id}>
                  <TableCell>{promotion.name}</TableCell>
                  <TableCell>
                    <code className="text-xs">{promotion.code ?? "—"}</code>
                  </TableCell>
                  <TableCell>{promotion.type}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        promotion.status === "active" ? "success" : "secondary"
                      }
                    >
                      {promotion.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-end">
                    <form
                      action={async () => {
                        "use server";
                        await setPromotionStatusAction(
                          promotion.id,
                          promotion.status === "active" ? "paused" : "active",
                        );
                      }}
                    >
                      <Button type="submit" size="sm" variant="outline">
                        {promotion.status === "active"
                          ? t("actions.pause")
                          : t("actions.activate")}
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
