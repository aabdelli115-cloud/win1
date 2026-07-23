"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import {
  Loader2,
  MoreHorizontal,
  RefreshCw,
  RotateCcw,
  Settings2,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/ui/empty-state";
import { Link } from "@/shared/i18n/navigation";
import {
  rollbackInstalledAppAction,
  setAutoUpdateAction,
  toggleInstalledAppAction,
  uninstallAppAction,
  updateInstalledAppAction,
} from "@/features/apps/actions/install-actions";
import { formatAppDate } from "@/features/apps/lib/format";
import { translateAppError } from "@/features/apps/lib/i18n";
import type { InstalledAppRow } from "@/features/apps/lib/types";
import { AppsNav } from "@/features/apps/ui/apps-nav";
import { AppLogo } from "@/features/apps/ui/app-logo";
import { ToggleSwitch } from "@/features/products/ui/editor/toggle-switch";
import { PageHeader } from "@/shared/ui/page-header";
import { Puzzle } from "lucide-react";

type InstalledAppsClientProps = {
  apps: InstalledAppRow[];
};

function statusVariant(status: InstalledAppRow["status"]) {
  switch (status) {
    case "active":
      return "success" as const;
    case "disabled":
      return "secondary" as const;
    case "error":
      return "warning" as const;
    default:
      return "outline" as const;
  }
}

function healthVariant(health: InstalledAppRow["healthStatus"]) {
  switch (health) {
    case "healthy":
      return "success" as const;
    case "degraded":
    case "unhealthy":
      return "warning" as const;
    default:
      return "outline" as const;
  }
}

export function InstalledAppsClient({ apps }: InstalledAppsClientProps) {
  const t = useTranslations("apps");
  const [pending, startTransition] = useTransition();

  const runAction = (fn: () => Promise<{ success: boolean; error?: string }>) => {
    startTransition(async () => {
      const result = await fn();
      if (result.success) {
        toast.success(t("toast.success"));
      } else {
        toast.error(translateAppError(t, result.error ?? "update_failed"));
      }
    });
  };

  return (
    <>
      <PageHeader title={t("installed.title")} description={t("installed.subtitle")} />
      <AppsNav />

      {apps.length === 0 ? (
        <EmptyState
          icon={Puzzle}
          title={t("installed.emptyTitle")}
          description={t("installed.emptyDescription")}
          action={{ label: t("installed.browse"), href: "/dashboard/apps" }}
        />
      ) : (
        <div className="grid gap-4">
          {apps.map((app) => (
            <Card key={app.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <AppLogo logoKey={app.logoKey} name={app.appName} />
                    <div className="min-w-0">
                      <CardTitle className="text-base">{app.appName}</CardTitle>
                      <p className="mt-1 text-sm text-muted-foreground">
                        v{app.version}
                        {app.updateAvailable && app.latestAvailableVersion
                          ? ` → v${app.latestAvailableVersion}`
                          : ""}
                      </p>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="size-8 p-0">
                        <MoreHorizontal className="size-4" aria-hidden />
                        <span className="sr-only">{t("installed.actions")}</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/dashboard/apps/installed/${app.id}`}>
                          <Settings2 className="size-4" aria-hidden />
                          {t("installed.configure")}
                        </Link>
                      </DropdownMenuItem>
                      {app.updateAvailable ? (
                        <DropdownMenuItem
                          onClick={() =>
                            runAction(() => updateInstalledAppAction(app.id))
                          }
                        >
                          <RefreshCw className="size-4" aria-hidden />
                          {t("installed.update")}
                        </DropdownMenuItem>
                      ) : null}
                      {app.previousVersionId ? (
                        <DropdownMenuItem
                          onClick={() =>
                            runAction(() => rollbackInstalledAppAction(app.id))
                          }
                        >
                          <RotateCcw className="size-4" aria-hidden />
                          {t("installed.rollback")}
                        </DropdownMenuItem>
                      ) : null}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={() => runAction(() => uninstallAppAction(app.id))}
                      >
                        <Trash2 className="size-4" aria-hidden />
                        {t("installed.uninstall")}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Badge variant={statusVariant(app.status)}>
                    {t(`installStatus.${app.status}`)}
                  </Badge>
                  <Badge variant={healthVariant(app.healthStatus)}>
                    {t(`health.${app.healthStatus}`)}
                  </Badge>
                  {app.updateAvailable ? (
                    <Badge variant="accent">{t("installed.updateAvailable")}</Badge>
                  ) : null}
                </div>

                <dl className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
                  <div className="flex justify-between gap-2">
                    <dt>{t("installed.installedAt")}</dt>
                    <dd className="text-foreground">{formatAppDate(app.installedAt)}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt>{t("installed.lastUsed")}</dt>
                    <dd className="text-foreground">{formatAppDate(app.lastUsedAt)}</dd>
                  </div>
                </dl>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <ToggleSwitch
                    checked={app.enabled}
                    disabled={pending}
                    label={t("installed.enable")}
                    onChange={(enabled) =>
                      runAction(() => toggleInstalledAppAction(app.id, enabled))
                    }
                  />
                  <ToggleSwitch
                    checked={app.autoUpdate}
                    disabled={pending}
                    label={t("installed.autoUpdate")}
                    onChange={(autoUpdate) =>
                      runAction(() => setAutoUpdateAction(app.id, autoUpdate))
                    }
                  />
                </div>

                <Button variant="outline" asChild className="w-full sm:w-auto">
                  <Link href={`/dashboard/apps/installed/${app.id}`}>
                    <Settings2 className="size-4" aria-hidden />
                    {t("installed.configure")}
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
