"use client";

import { useTransition } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Archive, CheckCircle2, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "@/shared/i18n/navigation";
import { Button } from "@/components/ui/button";
import {
  deleteProductsAction,
  setProductsStatusAction,
} from "@/features/products/actions/product-actions";
import { productErrorMessage } from "@/features/products/lib/error-message";

type ProductBulkBarProps = {
  selectedIds: string[];
  onClear: () => void;
};

export function ProductBulkBar({ selectedIds, onClear }: ProductBulkBarProps) {
  const t = useTranslations("products");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const count = selectedIds.length;

  function run(
    action: () => Promise<{ success: true } | { success: false; error: string }>,
    successKey: "toasts.bulkActivated" | "toasts.bulkArchived" | "toasts.bulkDeleted",
  ) {
    startTransition(async () => {
      const result = await action();
      if (!result.success) {
        toast.error(productErrorMessage(t, result.error));
        return;
      }
      toast.success(t(successKey, { count }));
      onClear();
      router.refresh();
    });
  }

  return (
    <AnimatePresence>
      {count > 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          className="sticky bottom-4 z-20 mx-auto flex w-full max-w-2xl items-center justify-between gap-3 rounded-2xl border border-primary/20 bg-card/95 px-4 py-3 shadow-soft-lg backdrop-blur-md"
        >
          <div className="flex items-center gap-2 text-sm">
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary/15 text-xs font-semibold text-primary">
              {count}
            </span>
            <span className="text-muted-foreground">{t("bulk.selected", { count })}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={pending}
              onClick={() =>
                run(
                  () => setProductsStatusAction(selectedIds, "active"),
                  "toasts.bulkActivated",
                )
              }
            >
              <CheckCircle2 className="size-4" aria-hidden />
              {t("bulk.activate")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={pending}
              onClick={() =>
                run(
                  () => setProductsStatusAction(selectedIds, "archived"),
                  "toasts.bulkArchived",
                )
              }
            >
              <Archive className="size-4" aria-hidden />
              {t("bulk.archive")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              disabled={pending}
              onClick={() =>
                run(() => deleteProductsAction(selectedIds), "toasts.bulkDeleted")
              }
            >
              <Trash2 className="size-4" aria-hidden />
              {t("bulk.delete")}
            </Button>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="size-8"
              onClick={onClear}
              aria-label={t("bulk.clear")}
            >
              <X className="size-4" />
            </Button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
