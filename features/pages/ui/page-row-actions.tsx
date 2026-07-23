"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import {
  Copy,
  Eye,
  MoreHorizontal,
  Pencil,
  Rocket,
  Trash2,
  Undo2,
} from "lucide-react";
import { toast } from "sonner";
import { Link } from "@/shared/i18n/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  deleteLandingPageAction,
  draftLandingPageAction,
  duplicateLandingPageAction,
  publishLandingPageAction,
} from "@/features/pages/actions/page-actions";
import { translatePagesKey } from "@/features/pages/lib/i18n";
import type { LandingPageListItem } from "@/features/pages/lib/types";

type PageRowActionsProps = {
  item: LandingPageListItem;
  storeSlug: string;
};

export function PageRowActions({ item, storeSlug }: PageRowActionsProps) {
  const t = useTranslations("pages");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function runAction(
    action: () => Promise<{ success: boolean; error?: string }>,
    successKey: string,
  ) {
    startTransition(async () => {
      const result = await action();
      if (result.success) {
        toast.success(translatePagesKey(t, successKey));
      } else {
        toast.error(translatePagesKey(t, `errors.${result.error ?? "unknown"}`));
      }
    });
  }

  const previewUrl = `/stores/${storeSlug}/p/${item.slug}`;

  return (
    <>
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" className="size-8" asChild>
          <Link href={`/dashboard/pages/${item.id}/edit`}>
            <Pencil className="size-4" />
            <span className="sr-only">{t("actions.edit")}</span>
          </Link>
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="size-8">
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href={previewUrl} target="_blank">
                <Eye className="size-4" />
                {t("actions.preview")}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() =>
                runAction(
                  () => publishLandingPageAction({ pageId: item.id }),
                  "toast.published",
                )
              }
            >
              <Rocket className="size-4" />
              {t("actions.publish")}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() =>
                runAction(
                  () => draftLandingPageAction(item.id),
                  "toast.drafted",
                )
              }
            >
              <Undo2 className="size-4" />
              {t("actions.draft")}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() =>
                runAction(
                  () => duplicateLandingPageAction(item.id),
                  "toast.duplicated",
                )
              }
            >
              <Copy className="size-4" />
              {t("actions.duplicate")}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 className="size-4" />
              {t("actions.delete")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("deleteDialog.title")}</DialogTitle>
            <DialogDescription>
              {t("deleteDialog.description", { name: item.name })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>
              {t("deleteDialog.cancel")}
            </Button>
            <Button
              variant="destructive"
              disabled={pending}
              onClick={() => {
                runAction(
                  () => deleteLandingPageAction(item.id),
                  "toast.deleted",
                );
                setDeleteOpen(false);
              }}
            >
              {t("deleteDialog.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
