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
import { listPlatformThemes } from "@/features/admin/lib/control-center";
import { setThemeStatusAction } from "@/features/admin/actions/control-center-actions";

export default async function AdminThemesPage() {
  const [t, themes] = await Promise.all([
    getTranslations("admin"),
    listPlatformThemes(await createSupabaseServerClient()),
  ]);
  return (
    <PageContainer>
      <PageHeader title={t("nav.themes")} description={t("subtitle")} />
      {themes.length === 0 ? (
        <EmptyState title={t("empty")} />
      ) : (
        <div className="border-border/60 overflow-hidden rounded-2xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("table.name")}</TableHead>
                <TableHead>Version</TableHead>
                <TableHead>Pricing</TableHead>
                <TableHead>{t("table.status")}</TableHead>
                <TableHead className="text-end">{t("table.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {themes.map((theme) => (
                <TableRow key={theme.id}>
                  <TableCell>
                    <p className="font-medium">{theme.name}</p>
                    <p className="text-muted-foreground text-xs">
                      {theme.slug}
                    </p>
                  </TableCell>
                  <TableCell>{theme.version}</TableCell>
                  <TableCell>
                    {theme.is_premium
                      ? `${theme.price_minor} ${theme.currency}`
                      : "Free"}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        theme.status === "enabled" ? "success" : "secondary"
                      }
                    >
                      {theme.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-end">
                    <form
                      action={async () => {
                        "use server";
                        await setThemeStatusAction(
                          theme.id,
                          theme.status === "enabled" ? "disabled" : "enabled",
                        );
                      }}
                    >
                      <Button type="submit" size="sm" variant="outline">
                        {theme.status === "enabled" ? "Disable" : "Enable"}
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
