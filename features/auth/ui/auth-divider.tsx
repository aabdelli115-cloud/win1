"use client";

import { useTranslations } from "next-intl";
import { Separator } from "@/components/ui/separator";

export function AuthDivider() {
  const t = useTranslations("auth");

  return (
    <div className="relative my-6">
      <div className="absolute inset-0 flex items-center">
        <Separator />
      </div>
      <div className="relative flex justify-center text-xs uppercase">
        <span className="bg-background px-2 text-muted-foreground">
          {t("divider")}
        </span>
      </div>
    </div>
  );
}
