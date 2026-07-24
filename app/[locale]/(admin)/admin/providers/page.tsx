import { getTranslations } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { PageContainer } from "@/shared/ui/page-container";
import { PageHeader } from "@/shared/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listControlProviders } from "@/features/admin/lib/control-center";
import { setProviderStatusAction } from "@/features/admin/actions/control-center-actions";

export default async function AdminProvidersPage() {
  const [t, providers] = await Promise.all([getTranslations("admin"), listControlProviders(await createSupabaseServerClient())]);
  return <PageContainer><PageHeader title={t("nav.providers")} description={t("subtitle")} />
    {providers.length === 0 ? <EmptyState title={t("empty")} /> : <div className="overflow-hidden rounded-2xl border border-border/60"><Table>
      <TableHeader><TableRow><TableHead>{t("table.name")}</TableHead><TableHead>Kind</TableHead><TableHead>{t("table.status")}</TableHead><TableHead>Environment</TableHead><TableHead>Health</TableHead><TableHead className="text-end">{t("table.actions")}</TableHead></TableRow></TableHeader>
      <TableBody>{providers.map((provider) => <TableRow key={provider.id}><TableCell><p className="font-medium">{provider.name}</p><p className="text-xs text-muted-foreground">{provider.slug}</p></TableCell><TableCell>{provider.kind}</TableCell><TableCell><Badge variant={provider.status === "enabled" ? "success" : "secondary"}>{provider.status}</Badge></TableCell><TableCell>{provider.environment}</TableCell><TableCell>{provider.healthStatus}</TableCell><TableCell className="text-end"><form action={async () => { "use server"; await setProviderStatusAction(provider.id, provider.status === "enabled" ? "disabled" : "enabled"); }}><Button type="submit" size="sm" variant="outline">{provider.status === "enabled" ? "Disable" : "Enable"}</Button></form></TableCell></TableRow>)}</TableBody>
    </Table></div>}
  </PageContainer>;
}
