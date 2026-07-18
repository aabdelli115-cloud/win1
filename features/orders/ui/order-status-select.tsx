"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useRouter } from "@/shared/i18n/navigation";
import { updateOrderStatusAction } from "@/features/orders/actions/order-actions";
import { ORDER_STATUSES, type OrderStatus } from "@/features/orders/lib/constants";
import { orderErrorMessage } from "@/features/orders/lib/error-message";
import { cn } from "@/shared/lib/utils";

type OrderStatusSelectProps = {
  orderId: string;
  value: OrderStatus;
  className?: string;
  size?: "sm" | "md";
};

export function OrderStatusSelect({
  orderId,
  value,
  className,
  size = "md",
}: OrderStatusSelectProps) {
  const t = useTranslations("orders");
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function onChange(next: OrderStatus) {
    if (next === value) return;

    startTransition(async () => {
      const result = await updateOrderStatusAction(orderId, next);
      if (!result.success) {
        toast.error(orderErrorMessage(t, result.error));
        return;
      }
      toast.success(t("toasts.statusUpdated"));
      router.refresh();
    });
  }

  return (
    <select
      value={value}
      disabled={pending}
      onChange={(e) => onChange(e.target.value as OrderStatus)}
      className={cn(
        "rounded-xl border border-border/70 bg-card px-3 text-sm font-medium text-foreground shadow-soft transition-opacity disabled:opacity-60",
        size === "sm" ? "h-9" : "h-10",
        className,
      )}
      aria-label={t("detail.changeStatus")}
    >
      {ORDER_STATUSES.map((status) => (
        <option key={status} value={status}>
          {t(`status.${status}`)}
        </option>
      ))}
    </select>
  );
}
