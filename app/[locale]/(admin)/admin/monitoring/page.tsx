import { getTranslations } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { PageContainer } from "@/shared/ui/page-container";
import { PageHeader } from "@/shared/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getMonitoringSnapshot } from "@/features/admin/lib/control-center";

export default async function AdminMonitoringPage() {
  const [t, snapshot] = await Promise.all([
    getTranslations("admin"),
    getMonitoringSnapshot(await createSupabaseServerClient()),
  ]);
  return (
    <PageContainer>
      <PageHeader title={t("nav.monitoring")} description={t("subtitle")} />
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="border-border/60 overflow-hidden rounded-2xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Component</TableHead>
                <TableHead>{t("table.status")}</TableHead>
                <TableHead>Latency</TableHead>
                <TableHead>Checked</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {snapshot.health.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.component}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        item.status === "healthy" ? "success" : "warning"
                      }
                    >
                      {item.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{item.latency_ms ?? "—"} ms</TableCell>
                  <TableCell>
                    {new Intl.DateTimeFormat().format(
                      new Date(item.checked_at),
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {snapshot.health.length === 0 ? (
            <EmptyState title={t("empty")} />
          ) : null}
        </section>
        <section className="border-border/60 overflow-hidden rounded-2xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Job</TableHead>
                <TableHead>{t("table.status")}</TableHead>
                <TableHead>Attempts</TableHead>
                <TableHead>{t("table.created")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {snapshot.jobs.map((job) => (
                <TableRow key={job.id}>
                  <TableCell>{job.job_key}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        job.status === "succeeded"
                          ? "success"
                          : job.status === "failed"
                            ? "warning"
                            : "outline"
                      }
                    >
                      {job.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{job.attempts}</TableCell>
                  <TableCell>
                    {new Intl.DateTimeFormat().format(new Date(job.created_at))}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {snapshot.jobs.length === 0 ? (
            <EmptyState title={t("empty")} />
          ) : null}
        </section>
      </div>
    </PageContainer>
  );
}
