import { getTranslations } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { PageContainer } from "@/shared/ui/page-container";
import { PageHeader } from "@/shared/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listPlatformAuditLogs } from "@/features/admin/lib/queries";

export default async function AdminAuditPage() {
  const [t, logs] = await Promise.all([getTranslations("admin"), listPlatformAuditLogs(await createSupabaseServerClient())]);
  return <PageContainer><PageHeader title={t("nav.audit")} description={t("subtitle")} />
    {logs.length === 0 ? <EmptyState title={t("empty")} /> : <div className="overflow-hidden rounded-2xl border border-border/60"><Table>
      <TableHeader><TableRow><TableHead>{t("table.created")}</TableHead><TableHead>{t("table.actor")}</TableHead><TableHead>{t("table.action")}</TableHead><TableHead>{t("table.entity")}</TableHead></TableRow></TableHeader>
      <TableBody>{logs.map((log) => <TableRow key={log.id}><TableCell>{new Intl.DateTimeFormat().format(new Date(log.createdAt))}</TableCell><TableCell>{log.actorEmail ?? "System"}</TableCell><TableCell>{log.action}</TableCell><TableCell>{log.entityType}</TableCell></TableRow>)}</TableBody>
    </Table></div>}
  </PageContainer>;
}
