"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { restoreRevisionAction } from "@/features/pages/actions/page-actions";
import type { LandingPageRevisionRow } from "@/features/pages/lib/types";

type HistoryDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pageId: string;
  revisions: LandingPageRevisionRow[];
  onRestored: () => void;
};

export function HistoryDrawer({
  open,
  onOpenChange,
  pageId,
  revisions,
  onRestored,
}: HistoryDrawerProps) {
  const t = useTranslations("pages");
  const [pending, startTransition] = useTransition();

  function restore(revisionId: string) {
    startTransition(async () => {
      const result = await restoreRevisionAction(pageId, revisionId);
      if (result.success) {
        toast.success(t("toast.restored"));
        onOpenChange(false);
        onRestored();
      } else {
        toast.error(t("errors.unknown"));
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[80vh] max-w-md overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t("builder.revisionHistory")}</DialogTitle>
        </DialogHeader>
        <ul className="space-y-2">
          {revisions.length === 0 ? (
            <li className="text-sm text-muted-foreground">
              {t("builder.noRevisions")}
            </li>
          ) : (
            revisions.map((rev) => (
              <li
                key={rev.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-border p-3"
              >
                <div>
                  <p className="text-sm font-medium">{rev.label}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(rev.created_at).toLocaleString()}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={pending}
                  onClick={() => restore(rev.id)}
                >
                  {t("builder.restore")}
                </Button>
              </li>
            ))
          )}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
