"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import type { LandingPageStatus } from "@/features/pages/lib/types";
import { cn } from "@/shared/lib/utils";

const statusStyles: Record<LandingPageStatus, string> = {
  draft: "bg-muted text-muted-foreground",
  published: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  scheduled: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  unpublished: "bg-red-500/10 text-red-700 dark:text-red-400",
};

export function PageStatusBadge({ status }: { status: LandingPageStatus }) {
  const t = useTranslations("pages");
  return (
    <Badge variant="secondary" className={cn("font-normal", statusStyles[status])}>
      {t(`status.${status}`)}
    </Badge>
  );
}
