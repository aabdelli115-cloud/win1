import { getTranslations } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { PageContainer } from "@/shared/ui/page-container";
import { PageHeader } from "@/shared/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listPlatformReports } from "@/features/admin/lib/queries";
import { updateReportAdminAction } from "@/features/admin/actions/admin-actions";

export default async function AdminReportsPage() {
  const [t, reports] = await Promise.all([getTranslations("admin"), listPlatformReports(await createSupabaseServerClient())]);
  return <PageContainer><PageHeader title={t("nav.reports")} description={t("subtitle")} />
    {reports.length === 0 ? <EmptyState title={t("empty")} /> : <div className="overflow-hidden rounded-2xl border border-border/60"><Table>
      <TableHeader><TableRow><TableHead>{t("table.target")}</TableHead><TableHead>{t("table.reason")}</TableHead><TableHead>{t("table.status")}</TableHead><TableHead>{t("table.created")}</TableHead><TableHead className="text-end">{t("table.actions")}</TableHead></TableRow></TableHeader>
      <TableBody>{reports.map((report) => <TableRow key={report.id}><TableCell>{report.targetType}</TableCell><TableCell>{report.reason}</TableCell><TableCell><Badge variant={report.status === "open" ? "warning" : "success"}>{report.status}</Badge></TableCell><TableCell>{new Intl.DateTimeFormat().format(new Date(report.createdAt))}</TableCell><TableCell className="text-end"><form action={async () => {
        "use server";
        await updateReportAdminAction(report.id, report.status === "open" ? "reviewing" : "resolved");
      }}><Button type="submit" size="sm" variant="outline">{report.status === "open" ? "Review" : t("actions.resolve")}</Button></form></TableCell></TableRow>)}</TableBody>
    </Table></div>}
  </PageContainer>;
}
