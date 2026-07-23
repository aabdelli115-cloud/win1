"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { KeyRound, Loader2, Plus, RotateCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/shared/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
  createApiKeyAction,
  deleteApiKeyAction,
  rotateApiKeyAction,
} from "@/features/integrations/actions/api-key-actions";
import { API_KEY_PERMISSIONS } from "@/features/integrations/lib/catalog";
import { formatIntegrationDate } from "@/features/integrations/lib/format";
import type { ApiKeyRow } from "@/features/integrations/lib/types";
import { IntegrationsNav } from "@/features/integrations/ui/integrations-nav";

type ApiKeysClientProps = {
  apiKeys: ApiKeyRow[];
};

export function ApiKeysClient({ apiKeys }: ApiKeysClientProps) {
  const t = useTranslations("integrations");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [name, setName] = useState("");
  const [permissions, setPermissions] = useState<string[]>([]);
  const [generatedKey, setGeneratedKey] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const togglePermission = (perm: string) => {
    setPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm],
    );
  };

  const handleCreate = async () => {
    setBusy(true);
    try {
      const result = await createApiKeyAction({ name, permissions });
      if (result.success) {
        if (result.data) {
          setGeneratedKey(result.data.key);
        }
        toast.success(t("toast.apiKeyCreated"));
        setName("");
        setPermissions([]);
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
        title={t("apiKeys.title")}
        description={t("apiKeys.subtitle")}
        action={
          <Button type="button" onClick={() => setDialogOpen(true)}>
            <Plus className="size-4" aria-hidden />
            {t("apiKeys.create")}
          </Button>
        }
      />

      <IntegrationsNav />

      {apiKeys.length === 0 ? (
        <EmptyState
          icon={KeyRound}
          title={t("apiKeys.emptyTitle")}
          description={t("apiKeys.emptyDescription")}
          action={{ label: t("apiKeys.create"), onClick: () => setDialogOpen(true) }}
        />
      ) : (
        <div className="rounded-2xl border border-border/60">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("apiKeys.table.name")}</TableHead>
                <TableHead>{t("apiKeys.table.prefix")}</TableHead>
                <TableHead>{t("apiKeys.table.permissions")}</TableHead>
                <TableHead>{t("apiKeys.table.usage")}</TableHead>
                <TableHead>{t("apiKeys.table.expires")}</TableHead>
                <TableHead className="text-end">{t("apiKeys.table.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {apiKeys.map((key) => (
                <TableRow key={key.id}>
                  <TableCell className="font-medium">
                    {key.name}
                    {key.revokedAt ? (
                      <Badge variant="warning" className="ms-2">
                        {t("apiKeys.revoked")}
                      </Badge>
                    ) : null}
                  </TableCell>
                  <TableCell>
                    <code className="text-xs">{key.keyPrefix}••••</code>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {key.permissions.slice(0, 2).map((p) => (
                        <Badge key={p} variant="outline" className="text-[10px]">
                          {p}
                        </Badge>
                      ))}
                      {key.permissions.length > 2 ? (
                        <Badge variant="outline" className="text-[10px]">
                          +{key.permissions.length - 2}
                        </Badge>
                      ) : null}
                    </div>
                  </TableCell>
                  <TableCell>{key.usageCount}</TableCell>
                  <TableCell>{formatIntegrationDate(key.expiresAt)}</TableCell>
                  <TableCell className="text-end">
                    <div className="flex justify-end gap-1">
                      {!key.revokedAt ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={async () => {
                            const result = await rotateApiKeyAction(key.id);
                            if (result.success && result.data) {
                              toast.success(t("toast.keyRotated"));
                              setGeneratedKey(result.data.key);
                              setDialogOpen(true);
                            } else {
                              toast.error(t("errors.save_failed"));
                            }
                          }}
                        >
                          <RotateCw className="size-4" aria-hidden />
                        </Button>
                      ) : null}
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={async () => {
                          const result = await deleteApiKeyAction(key.id);
                          toast[result.success ? "success" : "error"](
                            result.success ? t("toast.deleted") : t("errors.delete_failed"),
                          );
                        }}
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("apiKeys.create")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="key-name">{t("apiKeys.form.name")}</Label>
              <Input id="key-name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium">{t("apiKeys.form.permissions")}</p>
              <div className="grid gap-2">
                {API_KEY_PERMISSIONS.map((perm) => (
                  <label key={perm} className="flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={permissions.includes(perm)}
                      onCheckedChange={() => togglePermission(perm)}
                    />
                    {perm}
                  </label>
                ))}
              </div>
            </div>
            {generatedKey ? (
              <div className="rounded-xl bg-muted p-3 text-xs break-all">
                <p className="font-medium">{t("apiKeys.copyOnce")}</p>
                <code>{generatedKey}</code>
              </div>
            ) : null}
          </div>
          <DialogFooter>
            <Button type="button" disabled={busy} onClick={handleCreate}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : null}
              {t("apiKeys.create")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
