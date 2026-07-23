"use client";

import { useTranslations } from "next-intl";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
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
import { triggerSyncAction } from "@/features/integrations/actions/connection-actions";
import { formatIntegrationDate } from "@/features/integrations/lib/format";
import type {
  IntegrationConnectionRow,
  IntegrationSyncRunRow,
} from "@/features/integrations/lib/types";
import { IntegrationsNav } from "@/features/integrations/ui/integrations-nav";

type SyncCenterClientProps = {
  connections: IntegrationConnectionRow[];
  syncRuns: IntegrationSyncRunRow[];
};

export function SyncCenterClient({ connections, syncRuns }: SyncCenterClientProps) {
  const t = useTranslations("integrations");
  const syncable = connections.filter((c) => c.enabled);

  return (
    <>
      <PageHeader title={t("sync.title")} description={t("sync.subtitle")} />
      <IntegrationsNav />

      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-muted-foreground">
          {t("sync.manualSync")}
        </h2>
        {syncable.length === 0 ? (
          <EmptyState
            title={t("sync.emptyTitle")}
            description={t("sync.emptyDescription")}
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {syncable.map((connection) => (
              <div
                key={connection.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-border/60 bg-card p-4"
              >
                <div>
                  <p className="font-medium">
                    {t(`providers.${connection.provider}.name`)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t("sync.lastSync")}: {formatIntegrationDate(connection.lastSyncAt)}
                  </p>
                  {connection.nextSyncAt ? (
                    <p className="text-xs text-muted-foreground">
                      {t("sync.nextSync")}: {formatIntegrationDate(connection.nextSyncAt)}
                    </p>
                  ) : null}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    const result = await triggerSyncAction(connection.provider);
                    toast[result.success ? "success" : "error"](
                      result.success
                        ? t("toast.syncCompleted", {
                            count: result.data?.recordsProcessed ?? 0,
                          })
                        : t("errors.sync_failed"),
                    );
                  }}
                >
                  <RefreshCw className="size-4" aria-hidden />
                  {t("sync.runNow")}
                </Button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-muted-foreground">
          {t("sync.history")}
        </h2>
        {syncRuns.length === 0 ? (
          <EmptyState title={t("sync.noHistory")} description={t("sync.noHistoryDescription")} />
        ) : (
          <div className="rounded-2xl border border-border/60">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("sync.table.provider")}</TableHead>
                  <TableHead>{t("sync.table.status")}</TableHead>
                  <TableHead>{t("sync.table.records")}</TableHead>
                  <TableHead>{t("sync.table.trigger")}</TableHead>
                  <TableHead>{t("sync.table.started")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {syncRuns.map((run) => (
                  <TableRow key={run.id}>
                    <TableCell>{t(`providers.${run.provider}.name`)}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          run.status === "completed"
                            ? "success"
                            : run.status === "failed"
                              ? "warning"
                              : "outline"
                        }
                      >
                        {t(`sync.status.${run.status}`)}
                      </Badge>
                    </TableCell>
                    <TableCell>{run.recordsProcessed}</TableCell>
                    <TableCell>
                      {t(`sync.trigger.${run.triggerType}` as Parameters<typeof t>[0])}
                    </TableCell>
                    <TableCell>{formatIntegrationDate(run.startedAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>
    </>
  );
}
