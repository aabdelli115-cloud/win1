"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import {
  Eye,
  MoreHorizontal,
  Pencil,
  Printer,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { getPathname, Link, useRouter } from "@/shared/i18n/navigation";
import { useLocale } from "next-intl";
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
import { deleteOrderAction } from "@/features/orders/actions/order-actions";
import { orderErrorMessage } from "@/features/orders/lib/error-message";
import type { OrderListItem } from "@/features/orders/lib/types";
import { OrderStatusSelect } from "@/features/orders/ui/order-status-select";

type OrderRowActionsProps = {
  order: OrderListItem;
};

export function OrderRowActions({ order }: OrderRowActionsProps) {
  const t = useTranslations("orders");
  const locale = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [statusOpen, setStatusOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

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
            <Link href={`/dashboard/orders/${order.id}`}>
              <Eye className="size-4" aria-hidden />
              {t("actions.view")}
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setStatusOpen(true)}>
            <Pencil className="size-4" aria-hidden />
            {t("actions.editStatus")}
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => {
              const path = getPathname({
                locale,
                href: `/dashboard/orders/${order.id}`,
              });
              window.open(`${path}?print=1`, "_blank", "noopener,noreferrer");
            }}
          >
            <Printer className="size-4" aria-hidden />
            {t("actions.print")}
          </DropdownMenuItem>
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

      <Dialog open={statusOpen} onOpenChange={setStatusOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("statusDialog.title")}</DialogTitle>
            <DialogDescription>
              {t("statusDialog.description", {
                orderNumber: order.order_number,
              })}
            </DialogDescription>
          </DialogHeader>
          <OrderStatusSelect
            orderId={order.id}
            value={order.status}
            className="w-full"
          />
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setStatusOpen(false)}
            >
              {t("statusDialog.close")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("deleteDialog.title")}</DialogTitle>
            <DialogDescription>
              {t("deleteDialog.description", {
                orderNumber: order.order_number,
              })}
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
                  const result = await deleteOrderAction(order.id);
                  setConfirmDelete(false);
                  if (!result.success) {
                    toast.error(orderErrorMessage(t, result.error));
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
