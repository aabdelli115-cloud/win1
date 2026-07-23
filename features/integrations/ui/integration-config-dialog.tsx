"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ToggleSwitch } from "@/features/products/ui/editor/toggle-switch";
import {
  saveIntegrationAction,
  sendTestEmailAction,
  sendTestWhatsAppAction,
  testIntegrationAction,
  triggerSyncAction,
} from "@/features/integrations/actions/connection-actions";
import { getIntegrationDefinition } from "@/features/integrations/lib/catalog";
import { translateIntegrationError } from "@/features/integrations/lib/i18n";
import type {
  IntegrationConfig,
  IntegrationConnectionRow,
  IntegrationProvider,
} from "@/features/integrations/lib/types";
import { IntegrationLogo } from "@/features/integrations/ui/integration-logo";

type IntegrationConfigDialogProps = {
  provider: IntegrationProvider | null;
  connection: IntegrationConnectionRow | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const EMAIL_PROVIDERS: IntegrationProvider[] = [
  "email_smtp",
  "email_resend",
  "email_mailgun",
  "email_sendgrid",
  "email_ses",
];

export function IntegrationConfigDialog({
  provider,
  connection,
  open,
  onOpenChange,
}: IntegrationConfigDialogProps) {
  const t = useTranslations("integrations");
  const definition = provider ? getIntegrationDefinition(provider) : null;

  const [config, setConfig] = useState<IntegrationConfig>({});
  const [secrets, setSecrets] = useState<Record<string, string>>({});
  const [enabled, setEnabled] = useState(true);
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(false);
  const [autoSyncInterval, setAutoSyncInterval] = useState(60);
  const [testEmail, setTestEmail] = useState("");
  const [testPhone, setTestPhone] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!provider || !definition) return;
    setConfig(connection?.config ?? {});
    setSecrets({});
    setEnabled(connection?.enabled ?? true);
    setAutoSyncEnabled(connection?.autoSyncEnabled ?? false);
    setAutoSyncInterval(connection?.autoSyncIntervalMinutes ?? 60);
  }, [provider, connection, definition, open]);

  if (!provider || !definition) {
    return null;
  }

  const updateConfig = (key: string, value: unknown) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setBusy(true);
    try {
      const result = await saveIntegrationAction({
        provider,
        enabled,
        config,
        secrets,
        autoSyncEnabled,
        autoSyncIntervalMinutes: autoSyncInterval,
      });

      if (result.success) {
        toast.success(t("toast.saved"));
        onOpenChange(false);
      } else {
        toast.error(translateIntegrationError(t, result.error));
      }
    } finally {
      setBusy(false);
    }
  };

  const handleTest = async () => {
    setBusy(true);
    try {
      await saveIntegrationAction({
        provider,
        enabled,
        config,
        secrets,
        autoSyncEnabled,
        autoSyncIntervalMinutes: autoSyncInterval,
      });
      const result = await testIntegrationAction(provider);
      if (result.success) {
        toast.success(t("toast.testPassed"));
      } else {
        toast.error(result.message ?? t("errors.test_failed"));
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <IntegrationLogo logo={definition.logo} name={provider} />
            <div>
              <DialogTitle>{t(`providers.${provider}.name`)}</DialogTitle>
              <DialogDescription>
                {t(`providers.${provider}.description`)}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {definition.configFields.map((field) => (
            <div key={field.key} className="space-y-2">
              <Label htmlFor={`cfg-${field.key}`}>
                {t(field.labelKey as Parameters<typeof t>[0])}
                {field.required ? " *" : ""}
              </Label>
              {field.type === "boolean" ? (
                <ToggleSwitch
                  id={`cfg-${field.key}`}
                  checked={Boolean(config[field.key])}
                  label={t(field.labelKey as Parameters<typeof t>[0])}
                  onChange={(checked) => updateConfig(field.key, checked)}
                />
              ) : field.type === "textarea" ? (
                <Textarea
                  id={`cfg-${field.key}`}
                  value={String(config[field.key] ?? "")}
                  onChange={(e) => updateConfig(field.key, e.target.value)}
                  rows={3}
                />
              ) : (
                <Input
                  id={`cfg-${field.key}`}
                  type={field.type === "number" ? "number" : field.type === "url" ? "url" : "text"}
                  value={String(config[field.key] ?? "")}
                  placeholder={
                    field.placeholderKey
                      ? t(field.placeholderKey as Parameters<typeof t>[0])
                      : undefined
                  }
                  onChange={(e) =>
                    updateConfig(
                      field.key,
                      field.type === "number"
                        ? Number(e.target.value)
                        : e.target.value,
                    )
                  }
                />
              )}
            </div>
          ))}

          {definition.secretFields.map((field) => (
            <div key={field.key} className="space-y-2">
              <Label htmlFor={`sec-${field.key}`}>
                {t(field.labelKey as Parameters<typeof t>[0])}
                {field.required && !connection?.secretKeys.includes(field.key)
                  ? " *"
                  : ""}
              </Label>
              <Input
                id={`sec-${field.key}`}
                type="password"
                autoComplete="off"
                placeholder={
                  connection?.secretKeys.includes(field.key)
                    ? t("config.secretPlaceholder")
                    : undefined
                }
                value={secrets[field.key] ?? ""}
                onChange={(e) =>
                  setSecrets((prev) => ({ ...prev, [field.key]: e.target.value }))
                }
              />
            </div>
          ))}

          {definition.eventKeys?.length ? (
            <div className="space-y-2">
              <Label>{t("config.events")}</Label>
              <div className="flex flex-wrap gap-2">
                {definition.eventKeys.map((event) => (
                  <span
                    key={event}
                    className="rounded-full bg-muted px-3 py-1 text-xs font-medium"
                  >
                    {t(`events.${event}`)}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          {definition.supportsAutoSync ? (
            <>
              <ToggleSwitch
                checked={autoSyncEnabled}
                label={t("config.autoSync")}
                description={t("config.autoSyncDescription")}
                onChange={setAutoSyncEnabled}
              />
              {autoSyncEnabled ? (
                <div className="space-y-2">
                  <Label htmlFor="sync-interval">{t("config.syncInterval")}</Label>
                  <Input
                    id="sync-interval"
                    type="number"
                    min={5}
                    max={10080}
                    value={autoSyncInterval}
                    onChange={(e) => setAutoSyncInterval(Number(e.target.value))}
                  />
                </div>
              ) : null}
            </>
          ) : null}

          <ToggleSwitch
            checked={enabled}
            label={t("config.enabled")}
            onChange={setEnabled}
          />

          {EMAIL_PROVIDERS.includes(provider) ? (
            <div className="space-y-2 rounded-xl border border-border/60 p-4">
              <Label htmlFor="test-email">{t("config.testEmail")}</Label>
              <div className="flex gap-2">
                <Input
                  id="test-email"
                  type="email"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  placeholder="merchant@example.com"
                />
                <Button
                  type="button"
                  variant="outline"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      const result = await sendTestEmailAction(provider, testEmail);
                      toast[result.success ? "success" : "error"](
                        result.success ? t("toast.testEmailSent") : t("errors.test_failed"),
                      );
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  {t("config.sendTest")}
                </Button>
              </div>
            </div>
          ) : null}

          {provider === "whatsapp_cloud" ? (
            <div className="space-y-2 rounded-xl border border-border/60 p-4">
              <Label htmlFor="test-phone">{t("config.testPhone")}</Label>
              <div className="flex gap-2">
                <Input
                  id="test-phone"
                  type="tel"
                  value={testPhone}
                  onChange={(e) => setTestPhone(e.target.value)}
                />
                <Button
                  type="button"
                  variant="outline"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      const result = await sendTestWhatsAppAction(testPhone);
                      toast[result.success ? "success" : "error"](
                        result.success ? t("toast.testMessageSent") : t("errors.test_failed"),
                      );
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  {t("config.sendTest")}
                </Button>
              </div>
            </div>
          ) : null}
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-row">
          {definition.supportsAutoSync && connection ? (
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  const result = await triggerSyncAction(provider);
                  toast[result.success ? "success" : "error"](
                    result.success
                      ? t("toast.syncCompleted", {
                          count: result.data?.recordsProcessed ?? 0,
                        })
                      : t("errors.sync_failed"),
                  );
                } finally {
                  setBusy(false);
                }
              }}
            >
              {t("config.syncNow")}
            </Button>
          ) : null}
          {definition.supportsConnectionTest ? (
            <Button type="button" variant="outline" disabled={busy} onClick={handleTest}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : null}
              {t("config.testConnection")}
            </Button>
          ) : null}
          <Button type="button" disabled={busy} onClick={handleSave}>
            {busy ? <Loader2 className="size-4 animate-spin" /> : null}
            {t("config.save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
