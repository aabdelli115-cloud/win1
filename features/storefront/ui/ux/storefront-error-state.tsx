"use client";

import { AlertTriangle } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

type StorefrontErrorStateProps = {
  title?: string;
  description?: string;
  onRetry?: () => void;
};

export function StorefrontErrorState({
  title,
  description,
  onRetry,
}: StorefrontErrorStateProps) {
  const t = useTranslations("storefront");

  return (
    <div
      className="storefront-card flex flex-col items-center px-6 py-12 text-center"
      role="alert"
    >
      <AlertTriangle className="size-10 text-[var(--theme-warning)]" aria-hidden />
      <h3 className="mt-4 text-lg font-semibold">{title ?? t("errors.genericTitle")}</h3>
      <p className="mt-2 max-w-md text-sm text-[var(--theme-muted-text)]">
        {description ?? t("errors.genericDescription")}
      </p>
      {onRetry ? (
        <Button className="mt-6" onClick={onRetry}>
          {t("errors.retry")}
        </Button>
      ) : null}
    </div>
  );
}
