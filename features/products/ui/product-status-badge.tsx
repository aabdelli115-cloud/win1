"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import type { ProductStatus } from "@/features/products/lib/types";

const VARIANT: Record<
  ProductStatus,
  "secondary" | "success" | "warning" | "outline"
> = {
  draft: "secondary",
  active: "success",
  archived: "outline",
};

export function ProductStatusBadge({ status }: { status: ProductStatus }) {
  const t = useTranslations("products");

  return (
    <Badge variant={VARIANT[status]} className="font-medium">
      {t(`status.${status}`)}
    </Badge>
  );
}
