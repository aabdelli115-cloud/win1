import { getTranslations } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { PageContainer } from "@/shared/ui/page-container";
import { PageHeader } from "@/shared/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listModerationCases } from "@/features/admin/lib/queries";
import { updateModerationCaseAction } from "@/features/admin/actions/admin-actions";

export default async function AdminModerationPage() {
  const [t, cases] = await Promise.all([getTranslations("admin"), listModerationCases(await createSupabaseServerClient())]);
  return <PageContainer><PageHeader title={t("nav.moderation")} description={t("subtitle")} />
    {cases.length === 0 ? <EmptyState title={t("empty")} /> : <div className="overflow-hidden rounded-2xl border border-border/60"><Table>
      <TableHeader><TableRow><TableHead>{t("table.target")}</TableHead><TableHead>{t("table.reason")}</TableHead><TableHead>{t("table.status")}</TableHead><TableHead>{t("table.created")}</TableHead><TableHead className="text-end">{t("table.actions")}</TableHead></TableRow></TableHeader>
      <TableBody>{cases.map((item) => <TableRow key={item.id}><TableCell>{item.targetType}</TableCell><TableCell>{item.reason ?? "—"}</TableCell><TableCell><Badge variant={item.status === "pending" ? "warning" : "success"}>{item.status}</Badge></TableCell><TableCell>{new Intl.DateTimeFormat().format(new Date(item.createdAt))}</TableCell><TableCell className="text-end"><div className="flex justify-end gap-2"><form action={async () => {
        "use server";
        await updateModerationCaseAction(item.id, "approved");
      }}><Button type="submit" size="sm" variant="outline">{t("actions.approve")}</Button></form><form action={async () => {
        "use server";
        await updateModerationCaseAction(item.id, "rejected");
      }}><Button type="submit" size="sm" variant="outline">{t("actions.reject")}</Button></form></div></TableCell></TableRow>)}</TableBody>
    </Table></div>}
  </PageContainer>;
}
