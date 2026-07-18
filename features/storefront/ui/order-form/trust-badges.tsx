"use client";

import { useTranslations } from "next-intl";
import { Lock, ShieldCheck, Truck } from "lucide-react";

export function TrustBadges() {
  const t = useTranslations("storefront");

  const items = [
    { icon: ShieldCheck, label: t("trust.cod") },
    { icon: Truck, label: t("trust.delivery") },
    { icon: Lock, label: t("trust.privacy") },
  ];

  return (
    <div className="grid gap-2 sm:grid-cols-1">
      {items.map(({ icon: Icon, label }) => (
        <div
          key={label}
          className="flex items-center gap-2.5 rounded-xl bg-primary/[0.04] px-3 py-2.5 text-sm text-foreground"
        >
          <Icon className="size-4 shrink-0 text-primary" aria-hidden />
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}
