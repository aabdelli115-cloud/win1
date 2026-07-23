"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Loader2, Plus, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/shared/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { translateIntegrationError } from "@/features/integrations/lib/i18n";
import {
  createWebhookAction,
  deleteWebhookAction,
  retryWebhookDeliveryAction,
} from "@/features/integrations/actions/webhook-actions";
import { WEBHOOK_EVENT_TYPES } from "@/features/integrations/lib/catalog";
import { formatIntegrationDate } from "@/features/integrations/lib/format";
import type { WebhookDeliveryRow, WebhookRow } from "@/features/integrations/lib/types";
import { IntegrationsNav } from "@/features/integrations/ui/integrations-nav";

type WebhooksClientProps = {
  webhooks: WebhookRow[];
  failedDeliveries: WebhookDeliveryRow[];
};

export function WebhooksClient({ webhooks, failedDeliveries }: WebhooksClientProps) {
  const t = useTranslations("integrations");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [direction, setDirection] = useState<"outgoing" | "incoming">("outgoing");
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [createdSecret, setCreatedSecret] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleCreate = async () => {
    setBusy(true);
    try {
      const result = await createWebhookAction({
        direction,
        name,
        url: direction === "outgoing" ? url : undefined,
        eventTypes: [...WEBHOOK_EVENT_TYPES],
      });

      if (result.success) {
        if (result.data) {
          setCreatedSecret(result.data.secret);
        }
        toast.success(t("toast.webhookCreated"));
        setName("");
        setUrl("");
      } else {
        toast.error(translateIntegrationError(t, result.error));
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        title={t("webhooks.title")}
        description={t("webhooks.subtitle")}
        action={
          <Button type="button" onClick={() => setDialogOpen(true)}>
            <Plus className="size-4" aria-hidden />
            {t("webhooks.create")}
          </Button>
        }
      />

      <IntegrationsNav />

      {webhooks.length === 0 ? (
        <EmptyState
          title={t("webhooks.emptyTitle")}
          description={t("webhooks.emptyDescription")}
          action={{ label: t("webhooks.create"), onClick: () => setDialogOpen(true) }}
        />
      ) : (
        <div className="rounded-2xl border border-border/60">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("webhooks.table.name")}</TableHead>
                <TableHead>{t("webhooks.table.direction")}</TableHead>
                <TableHead>{t("webhooks.table.url")}</TableHead>
                <TableHead>{t("webhooks.table.status")}</TableHead>
                <TableHead>{t("webhooks.table.lastTriggered")}</TableHead>
                <TableHead className="text-end">{t("webhooks.table.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {webhooks.map((webhook) => (
                <TableRow key={webhook.id}>
                  <TableCell className="font-medium">{webhook.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{t(`webhooks.direction.${webhook.direction}`)}</Badge>
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate text-muted-foreground">
                    {webhook.url ?? webhook.endpointPath ?? "—"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={webhook.enabled ? "success" : "secondary"}>
                      {webhook.enabled ? t("webhooks.enabled") : t("webhooks.disabled")}
                    </Badge>
                  </TableCell>
                  <TableCell>{formatIntegrationDate(webhook.lastTriggeredAt)}</TableCell>
                  <TableCell className="text-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={async () => {
                        const result = await deleteWebhookAction(webhook.id);
                        toast[result.success ? "success" : "error"](
                          result.success ? t("toast.deleted") : t("errors.delete_failed"),
                        );
                      }}
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {failedDeliveries.length > 0 ? (
        <section className="space-y-4">
          <h2 className="text-sm font-semibold">{t("webhooks.failedDeliveries")}</h2>
          <div className="rounded-2xl border border-border/60">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("webhooks.table.name")}</TableHead>
                  <TableHead>{t("webhooks.table.attempts")}</TableHead>
                  <TableHead>{t("webhooks.table.error")}</TableHead>
                  <TableHead className="text-end">{t("webhooks.table.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {failedDeliveries.map((delivery) => (
                  <TableRow key={delivery.id}>
                    <TableCell>{delivery.webhookName}</TableCell>
                    <TableCell>{delivery.attemptCount}</TableCell>
                    <TableCell className="max-w-[240px] truncate text-muted-foreground">
                      {delivery.errorMessage ?? "—"}
                    </TableCell>
                    <TableCell className="text-end">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={async () => {
                          const result = await retryWebhookDeliveryAction(delivery.id);
                          toast[result.success ? "success" : "error"](
                            result.success ? t("toast.retryQueued") : t("errors.save_failed"),
                          );
                        }}
                      >
                        <RefreshCw className="size-4" aria-hidden />
                        {t("webhooks.retry")}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>
      ) : null}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("webhooks.create")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex gap-2">
              {(["outgoing", "incoming"] as const).map((d) => (
                <Button
                  key={d}
                  type="button"
                  variant={direction === d ? "default" : "outline"}
                  onClick={() => setDirection(d)}
                >
                  {t(`webhooks.direction.${d}`)}
                </Button>
              ))}
            </div>
            <div className="space-y-2">
              <Label htmlFor="wh-name">{t("webhooks.form.name")}</Label>
              <Input id="wh-name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            {direction === "outgoing" ? (
              <div className="space-y-2">
                <Label htmlFor="wh-url">{t("webhooks.form.url")}</Label>
                <Input id="wh-url" type="url" value={url} onChange={(e) => setUrl(e.target.value)} />
              </div>
            ) : null}
            {createdSecret ? (
              <div className="rounded-xl bg-muted p-3 text-xs break-all">
                <p className="font-medium">{t("webhooks.secretLabel")}</p>
                <code>{createdSecret}</code>
              </div>
            ) : null}
          </div>
          <DialogFooter>
            <Button type="button" disabled={busy} onClick={handleCreate}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : null}
              {t("webhooks.create")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
