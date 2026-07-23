"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@/shared/i18n/navigation";
import {
  createAppWebhookAction,
  deleteAppWebhookAction,
  generateAppApiKeyAction,
  rotateOAuthSecretAction,
  saveAppConfigAction,
  saveAppSecretAction,
  updateOAuthClientAction,
} from "@/features/apps/actions/settings-actions";
import { WEBHOOK_EVENTS } from "@/features/apps/lib/constants";
import { formatAppDate } from "@/features/apps/lib/format";
import { translateAppError } from "@/features/apps/lib/i18n";
import type { InstalledAppDetail } from "@/features/apps/lib/types";
import { AppsNav } from "@/features/apps/ui/apps-nav";
import { AppLogo } from "@/features/apps/ui/app-logo";
import { PageHeader } from "@/shared/ui/page-header";

type AppSettingsClientProps = {
  app: InstalledAppDetail;
};

export function AppSettingsClient({ app }: AppSettingsClientProps) {
  const t = useTranslations("apps");
  const [pending, startTransition] = useTransition();
  const [configJson, setConfigJson] = useState(JSON.stringify(app.config, null, 2));
  const [secretKey, setSecretKey] = useState("api_key");
  const [secretValue, setSecretValue] = useState("");
  const [webhookUrl, setWebhookUrl] = useState("");
  const [webhookEvents, setWebhookEvents] = useState<string[]>(["order_created"]);
  const [redirectUri, setRedirectUri] = useState(app.oauthClient?.redirectUris[0] ?? "");

  const run = (fn: () => Promise<{ success: boolean; error?: string; data?: unknown }>) => {
    startTransition(async () => {
      const result = await fn();
      if (result.success) {
        toast.success(t("toast.success"));
      } else {
        toast.error(translateAppError(t, result.error));
      }
    });
  };

  return (
    <>
      <PageHeader
        title={app.appName}
        description={t("settings.subtitle", { version: app.version })}
        action={
          <Button variant="outline" asChild>
            <Link href="/dashboard/apps/installed">{t("settings.back")}</Link>
          </Button>
        }
      />
      <AppsNav />

      <div className="mb-6 flex items-center gap-3">
        <AppLogo logoKey={app.logoKey} name={app.appName} />
        <div>
          <p className="font-medium">{app.appName}</p>
          <p className="text-sm text-muted-foreground">v{app.version}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("settings.connection")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Badge variant={app.enabled ? "success" : "secondary"}>
                {app.enabled ? t("settings.connected") : t("settings.disabled")}
              </Badge>
              <Badge variant="outline">{t(`health.${app.healthStatus}`)}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {t("settings.installedAt")}: {formatAppDate(app.installedAt)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("settings.permissions")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-1 text-sm">
              {app.permissions.map((permission) => (
                <li key={permission}>{t(`permissions.${permission}`)}</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">{t("settings.configuration")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea
              value={configJson}
              onChange={(e) => setConfigJson(e.target.value)}
              rows={8}
              className="font-mono text-xs"
              aria-label={t("settings.configuration")}
            />
            <Button
              disabled={pending}
              onClick={() =>
                run(async () => {
                  try {
                    const parsed = JSON.parse(configJson) as Record<string, unknown>;
                    return saveAppConfigAction(app.id, parsed);
                  } catch {
                    return { success: false, error: "validation_failed" };
                  }
                })
              }
            >
              {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
              {t("settings.saveConfig")}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("settings.apiKeys")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {app.secretKeys.length > 0 ? (
              <ul className="text-sm text-muted-foreground">
                {app.secretKeys.map((key) => (
                  <li key={key}>{key}</li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">{t("settings.noSecrets")}</p>
            )}
            <div className="flex gap-2">
              <Input value={secretKey} onChange={(e) => setSecretKey(e.target.value)} placeholder={t("settings.secretKey")} />
              <Input
                value={secretValue}
                onChange={(e) => setSecretValue(e.target.value)}
                type="password"
                placeholder={t("settings.secretValue")}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                disabled={pending}
                onClick={() => run(() => saveAppSecretAction(app.id, secretKey, secretValue))}
              >
                {t("settings.saveSecret")}
              </Button>
              <Button
                variant="outline"
                disabled={pending}
                onClick={() => run(() => generateAppApiKeyAction(app.id, "default"))}
              >
                {t("settings.generateKey")}
              </Button>
            </div>
          </CardContent>
        </Card>

        {app.oauthClient ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("settings.oauth")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground">{t("settings.clientId")}</p>
                <p className="font-mono text-sm">{app.oauthClient.clientId}</p>
              </div>
              <Input
                value={redirectUri}
                onChange={(e) => setRedirectUri(e.target.value)}
                placeholder={t("settings.redirectUri")}
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  disabled={pending}
                  onClick={() =>
                    run(() =>
                      updateOAuthClientAction(app.id, { redirectUris: [redirectUri] }),
                    )
                  }
                >
                  {t("settings.saveOAuth")}
                </Button>
                <Button
                  variant="outline"
                  disabled={pending}
                  onClick={() => run(() => rotateOAuthSecretAction(app.id))}
                >
                  {t("settings.rotateSecret")}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : null}

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">{t("settings.webhooks")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {app.webhooks.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("settings.noWebhooks")}</p>
            ) : (
              app.webhooks.map((webhook) => (
                <div
                  key={webhook.id}
                  className="flex flex-col gap-2 rounded-xl border border-border/60 p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate font-mono text-sm">{webhook.url}</p>
                    <p className="text-xs text-muted-foreground">
                      {webhook.eventTypes.join(", ")}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={pending}
                    onClick={() => run(() => deleteAppWebhookAction(webhook.id))}
                  >
                    <Trash2 className="size-4" aria-hidden />
                    {t("settings.deleteWebhook")}
                  </Button>
                </div>
              ))
            )}

            <div className="space-y-3 rounded-xl border border-dashed border-border/60 p-4">
              <Input
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                placeholder="https://example.com/webhooks/winmax"
              />
              <div className="flex flex-wrap gap-2">
                {WEBHOOK_EVENTS.map((event) => (
                  <button
                    key={event}
                    type="button"
                    onClick={() =>
                      setWebhookEvents((current) =>
                        current.includes(event)
                          ? current.filter((e) => e !== event)
                          : [...current, event],
                      )
                    }
                    className={`rounded-full px-3 py-1 text-xs ${
                      webhookEvents.includes(event)
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {t(`webhookEvents.${event}`)}
                  </button>
                ))}
              </div>
              <Button
                disabled={pending || !webhookUrl}
                onClick={() =>
                  run(() =>
                    createAppWebhookAction(app.id, {
                      url: webhookUrl,
                      eventTypes: webhookEvents as typeof WEBHOOK_EVENTS,
                      enabled: true,
                    }),
                  )
                }
              >
                <Plus className="size-4" aria-hidden />
                {t("settings.addWebhook")}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">{t("settings.usage")}</CardTitle>
          </CardHeader>
          <CardContent>
            {app.usageStats.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("settings.noUsage")}</p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-3">
                {app.usageStats.map((stat) => (
                  <div key={`${stat.metricKey}-${stat.periodStart}`} className="rounded-xl border p-3">
                    <p className="text-xs text-muted-foreground">{stat.metricKey}</p>
                    <p className="text-lg font-semibold">{stat.metricValue}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">{t("settings.logs")}</CardTitle>
          </CardHeader>
          <CardContent>
            {app.logs.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("settings.noLogs")}</p>
            ) : (
              <ul className="space-y-2">
                {app.logs.map((log) => (
                  <li key={log.id} className="flex flex-col gap-1 border-b border-border/60 pb-2 text-sm last:border-0">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="outline">{log.logType}</Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatAppDate(log.createdAt)}
                      </span>
                    </div>
                    <p>{log.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
