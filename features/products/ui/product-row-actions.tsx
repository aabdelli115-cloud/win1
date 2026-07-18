"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import {
  Archive,
  Copy,
  ExternalLink,
  Link2,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Link, useRouter } from "@/shared/i18n/navigation";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  archiveProductAction,
  deleteProductAction,
  duplicateProductAction,
} from "@/features/products/actions/product-actions";
import { productErrorMessage } from "@/features/products/lib/error-message";
import type { ProductListItem } from "@/features/products/lib/types";

type ProductRowActionsProps = {
  product: ProductListItem;
  storeSlug: string;
  previewBaseUrl: string;
};

export function ProductRowActions({
  product,
  storeSlug,
  previewBaseUrl,
}: ProductRowActionsProps) {
  const t = useTranslations("products");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const productUrl = `${previewBaseUrl}/products/${product.slug}`;
  const storefrontHint = `https://${storeSlug}.winmax.dz/products/${product.slug}`;

  function copyLink() {
    void navigator.clipboard.writeText(storefrontHint).then(
      () => toast.success(t("toasts.linkCopied")),
      () => toast.error(t("toasts.linkCopyFailed")),
    );
  }

  function runAction(action: () => Promise<void>) {
    startTransition(async () => {
      await action();
    });
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label={t("actions.menu")}
            disabled={pending}
          >
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link href={`/dashboard/products/${product.id}`}>
              <Pencil className="size-4" aria-hidden />
              {t("actions.edit")}
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => window.open(productUrl, "_blank", "noopener,noreferrer")}
          >
            <ExternalLink className="size-4" aria-hidden />
            {t("actions.preview")}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={copyLink}>
            <Link2 className="size-4" aria-hidden />
            {t("actions.copyLink")}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={() =>
              runAction(async () => {
                const result = await duplicateProductAction(product.id);
                if (!result.success) {
                  toast.error(productErrorMessage(t, result.error));
                  return;
                }
                toast.success(t("toasts.duplicated"));
                router.push(`/dashboard/products/${result.data.id}`);
              })
            }
          >
            <Copy className="size-4" aria-hidden />
            {t("actions.duplicate")}
          </DropdownMenuItem>
          {product.status !== "archived" ? (
            <DropdownMenuItem
              onSelect={() =>
                runAction(async () => {
                  const result = await archiveProductAction(product.id);
                  if (!result.success) {
                    toast.error(productErrorMessage(t, result.error));
                    return;
                  }
                  toast.success(t("toasts.archived"));
                  router.refresh();
                })
              }
            >
              <Archive className="size-4" aria-hidden />
              {t("actions.archive")}
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            destructive
            onSelect={() => setConfirmDelete(true)}
          >
            <Trash2 className="size-4" aria-hidden />
            {t("actions.delete")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("deleteDialog.title")}</DialogTitle>
            <DialogDescription>
              {t("deleteDialog.description", { name: product.name })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmDelete(false)}
            >
              {t("deleteDialog.cancel")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={pending}
              onClick={() =>
                runAction(async () => {
                  const result = await deleteProductAction(product.id);
                  setConfirmDelete(false);
                  if (!result.success) {
                    toast.error(productErrorMessage(t, result.error));
                    return;
                  }
                  toast.success(t("toasts.deleted"));
                  router.refresh();
                })
              }
            >
              {t("deleteDialog.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
