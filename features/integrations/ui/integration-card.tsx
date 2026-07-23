"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  Activity,
  Loader2,
  MoreHorizontal,
  RefreshCw,
  Settings2,
  Trash2,
  Unplug,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ToggleSwitch } from "@/features/products/ui/editor/toggle-switch";
import { IntegrationLogo } from "@/features/integrations/ui/integration-logo";
import {
  deleteIntegrationAction,
  reconnectIntegrationAction,
  testIntegrationAction,
  toggleIntegrationAction,
} from "@/features/integrations/actions/connection-actions";
import type {
  IntegrationCardData,
  IntegrationConnectionRow,
  IntegrationProvider,
} from "@/features/integrations/lib/types";
import { formatIntegrationDate } from "@/features/integrations/lib/format";
import { translateIntegrationError } from "@/features/integrations/lib/i18n";

type IntegrationCardProps = {
  data: IntegrationCardData;
  onConfigure: (provider: IntegrationProvider) => void;
};

function statusVariant(status: IntegrationConnectionRow["status"] | undefined) {
  switch (status) {
    case "connected":
      return "success" as const;
    case "error":
      return "warning" as const;
    case "pending":
      return "accent" as const;
    default:
      return "secondary" as const;
  }
}

function healthVariant(health: IntegrationConnectionRow["healthStatus"] | undefined) {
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

export function IntegrationCard({ data, onConfigure }: IntegrationCardProps) {
  const t = useTranslations("integrations");
  const [busy, setBusy] = useState<string | null>(null);
  const { definition, connection } = data;
  const provider = definition.provider;
  const isConnected = Boolean(connection);

  const runAction = async (
    action: string,
    fn: () => Promise<{ success: boolean; message?: string; error?: string }>,
  ) => {
    setBusy(action);
    try {
      const result = await fn();
      if (result.success) {
        toast.success(t("toast.success"));
      } else {
        toast.error(result.message ?? translateIntegrationError(t, result.error));
      }
    } finally {
      setBusy(null);
    }
  };

  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <IntegrationLogo logo={definition.logo} name={provider} />
            <div className="min-w-0">
              <CardTitle className="text-base">{t(`providers.${provider}.name`)}</CardTitle>
              <CardDescription className="mt-1 line-clamp-2">
                {t(`providers.${provider}.description`)}
              </CardDescription>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="size-8 p-0 shrink-0">
                <MoreHorizontal className="size-4" aria-hidden />
                <span className="sr-only">{t("card.actions")}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onConfigure(provider)}>
                <Settings2 className="size-4" aria-hidden />
                {t("card.configure")}
              </DropdownMenuItem>
              {isConnected ? (
                <>
                  <DropdownMenuItem
                    onClick={() =>
                      runAction("test", () => testIntegrationAction(provider))
                    }
                  >
                    <Activity className="size-4" aria-hidden />
                    {t("card.testConnection")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() =>
                      runAction("reconnect", () => reconnectIntegrationAction(provider))
                    }
                  >
                    <RefreshCw className="size-4" aria-hidden />
                    {t("card.reconnect")}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onClick={() =>
                      runAction("delete", () => deleteIntegrationAction(provider))
                    }
                  >
                    <Trash2 className="size-4" aria-hidden />
                    {t("card.remove")}
                  </DropdownMenuItem>
                </>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-4 pt-0">
        <div className="flex flex-wrap gap-2">
          <Badge variant={connection ? statusVariant(connection.status) : "outline"}>
            {t(`status.${connection?.status ?? "disconnected"}`)}
          </Badge>
          {connection ? (
            <Badge variant={healthVariant(connection.healthStatus)}>
              {t(`health.${connection.healthStatus}`)}
            </Badge>
          ) : null}
          <Badge variant="outline">v{definition.version}</Badge>
        </div>

        <dl className="grid gap-2 text-xs text-muted-foreground">
          <div className="flex justify-between gap-2">
            <dt>{t("card.lastSync")}</dt>
            <dd className="text-foreground">
              {formatIntegrationDate(connection?.lastSyncAt)}
            </dd>
          </div>
        </dl>

        <div className="mt-auto space-y-3">
          {isConnected ? (
            <ToggleSwitch
              checked={connection!.enabled}
              disabled={busy === "toggle"}
              label={t("card.enable")}
              onChange={(enabled) =>
                runAction("toggle", () => toggleIntegrationAction(provider, enabled))
              }
            />
          ) : (
            <Button
              type="button"
              className="w-full"
              onClick={() => onConfigure(provider)}
            >
              {busy ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : (
                <Unplug className="size-4" aria-hidden />
              )}
              {t("card.connect")}
            </Button>
          )}

          {isConnected ? (
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => onConfigure(provider)}
            >
              <Settings2 className="size-4" aria-hidden />
              {t("card.configure")}
            </Button>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
