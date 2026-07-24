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
import { listFeatureFlags } from "@/features/admin/lib/control-center";
import { setFeatureFlagAction } from "@/features/admin/actions/control-center-actions";

export default async function AdminFeatureFlagsPage() {
  const [t, flags] = await Promise.all([
    getTranslations("admin"),
    listFeatureFlags(await createSupabaseServerClient()),
  ]);
  return (
    <PageContainer>
      <PageHeader title={t("nav.features")} description={t("subtitle")} />
      {flags.length === 0 ? (
        <EmptyState title={t("empty")} />
      ) : (
        <div className="border-border/60 overflow-hidden rounded-2xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Slug</TableHead>
                <TableHead>{t("table.name")}</TableHead>
                <TableHead>{t("table.status")}</TableHead>
                <TableHead>Audience</TableHead>
                <TableHead className="text-end">{t("table.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {flags.map((flag) => (
                <TableRow key={flag.id}>
                  <TableCell>
                    <code className="text-xs">{flag.slug}</code>
                  </TableCell>
                  <TableCell>{flag.name}</TableCell>
                  <TableCell>
                    <Badge variant={flag.enabled ? "success" : "secondary"}>
                      {flag.enabled ? "enabled" : "disabled"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {flag.internal_only
                      ? "internal"
                      : flag.is_beta
                        ? "beta"
                        : "public"}
                  </TableCell>
                  <TableCell className="text-end">
                    <form
                      action={async () => {
                        "use server";
                        await setFeatureFlagAction(flag.id, {
                          enabled: !flag.enabled,
                        });
                      }}
                    >
                      <Button type="submit" size="sm" variant="outline">
                        {flag.enabled ? "Disable" : "Enable"}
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
