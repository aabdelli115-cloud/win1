import { getTranslations } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { PageContainer } from "@/shared/ui/page-container";
import { PageHeader } from "@/shared/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listOrganizations } from "@/features/admin/lib/queries";

export default async function AdminOrganizationsPage() {
  const [t, organizations] = await Promise.all([
    getTranslations("admin"), listOrganizations(await createSupabaseServerClient()),
  ]);
  return <PageContainer><PageHeader title={t("nav.organizations")} description={t("subtitle")} />
    {organizations.length === 0 ? <EmptyState title={t("empty")} /> : <div className="overflow-hidden rounded-2xl border border-border/60"><Table>
      <TableHeader><TableRow><TableHead>{t("table.name")}</TableHead><TableHead>Slug</TableHead><TableHead>{t("table.status")}</TableHead><TableHead>{t("table.created")}</TableHead></TableRow></TableHeader>
      <TableBody>{organizations.map((organization) => <TableRow key={organization.id}><TableCell className="font-medium">{organization.name}</TableCell><TableCell>{organization.slug}</TableCell><TableCell><Badge variant={organization.status === "active" ? "success" : "warning"}>{organization.status}</Badge></TableCell><TableCell>{new Intl.DateTimeFormat().format(new Date(organization.createdAt))}</TableCell></TableRow>)}</TableBody>
    </Table></div>}
  </PageContainer>;
}
