"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Download, ScrollText } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/shared/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { exportLogsAction } from "@/features/integrations/actions/api-key-actions";
import { formatIntegrationDate } from "@/features/integrations/lib/format";
import type { IntegrationLogRow } from "@/features/integrations/lib/types";
import { IntegrationsNav } from "@/features/integrations/ui/integrations-nav";

const LOG_TYPE_FILTERS = [
  "all",
  "connection",
  "sync",
  "error",
  "api",
  "webhook",
] as const;

type LogsClientProps = {
  logs: IntegrationLogRow[];
};

export function LogsClient({ logs: initialLogs }: LogsClientProps) {
  const t = useTranslations("integrations");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<
    (typeof LOG_TYPE_FILTERS)[number]
  >("all");

  const logs = initialLogs.filter((log) => {
    const matchesType = typeFilter === "all" || log.logType === typeFilter;
    const q = search.toLowerCase();
    const matchesSearch = !q || log.message.toLowerCase().includes(q);
    return matchesType && matchesSearch;
  });

  const handleExport = async () => {
    const result = await exportLogsAction(typeFilter === "all" ? undefined : typeFilter);
    if (result.success && result.data) {
      const blob = new Blob([result.data.csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `winmax-integration-logs-${Date.now()}.csv`;
      anchor.click();
      URL.revokeObjectURL(url);
      toast.success(t("toast.exported"));
    } else {
      toast.error(t("errors.save_failed"));
    }
  };

  return (
    <>
      <PageHeader
        title={t("logs.title")}
        description={t("logs.subtitle")}
        action={
          <Button type="button" variant="outline" onClick={handleExport}>
            <Download className="size-4" aria-hidden />
            {t("logs.export")}
          </Button>
        }
      />

      <IntegrationsNav />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("logs.searchPlaceholder")}
          className="sm:max-w-sm"
        />
        <div className="flex flex-wrap gap-2">
          {LOG_TYPE_FILTERS.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setTypeFilter(type)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                typeFilter === type
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {t(`logs.types.${type}`)}
            </button>
          ))}
        </div>
      </div>

      {logs.length === 0 ? (
        <EmptyState
          icon={ScrollText}
          title={t("logs.emptyTitle")}
          description={t("logs.emptyDescription")}
        />
      ) : (
        <div className="rounded-2xl border border-border/60">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("logs.table.time")}</TableHead>
                <TableHead>{t("logs.table.type")}</TableHead>
                <TableHead>{t("logs.table.level")}</TableHead>
                <TableHead>{t("logs.table.message")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {formatIntegrationDate(log.createdAt)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{t(`logs.types.${log.logType}`)}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        log.level === "error"
                          ? "warning"
                          : log.level === "warn"
                            ? "accent"
                            : "secondary"
                      }
                    >
                      {log.level}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-md truncate">{log.message}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}
