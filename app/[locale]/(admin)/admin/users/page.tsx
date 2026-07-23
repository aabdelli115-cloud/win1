import { getTranslations } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { PageContainer } from "@/shared/ui/page-container";
import { PageHeader } from "@/shared/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listAdminUsers } from "@/features/admin/lib/queries";
import { updateUserRoleAdminAction } from "@/features/admin/actions/admin-actions";

export default async function AdminUsersPage() {
  const [t, users] = await Promise.all([
    getTranslations("admin"),
    listAdminUsers(await createSupabaseServerClient()),
  ]);

  return (
    <PageContainer>
      <PageHeader title={t("nav.users")} description={t("subtitle")} />
      {users.length === 0 ? <EmptyState title={t("empty")} /> : (
        <div className="overflow-hidden rounded-2xl border border-border/60">
          <Table>
            <TableHeader><TableRow>
              <TableHead>{t("table.name")}</TableHead><TableHead>{t("table.email")}</TableHead>
              <TableHead>{t("table.role")}</TableHead><TableHead>{t("table.created")}</TableHead>
              <TableHead className="text-end">{t("table.actions")}</TableHead>
            </TableRow></TableHeader>
            <TableBody>{users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>{user.fullName ?? "—"}</TableCell><TableCell>{user.email}</TableCell>
                <TableCell><Badge variant={user.role === "admin" ? "purple" : "outline"}>{user.role}</Badge></TableCell>
                <TableCell>{new Intl.DateTimeFormat().format(new Date(user.createdAt))}</TableCell>
                <TableCell className="text-end">
                  <form action={async () => {
                    "use server";
                    await updateUserRoleAdminAction(user.id, user.role === "staff" ? "merchant" : "staff");
                  }}>
                    <Button type="submit" size="sm" variant="outline">{user.role === "staff" ? "merchant" : "staff"}</Button>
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
