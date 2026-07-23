"use client";

import { Link, usePathname } from "@/shared/i18n/navigation";
import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard/integrations", key: "home" as const, exact: true },
  { href: "/dashboard/integrations/webhooks", key: "webhooks" as const },
  { href: "/dashboard/integrations/api-keys", key: "apiKeys" as const },
  { href: "/dashboard/integrations/sync", key: "sync" as const },
  { href: "/dashboard/integrations/logs", key: "logs" as const },
];

export function IntegrationsNav() {
  const pathname = usePathname();
  const t = useTranslations("integrations.nav");

  return (
    <nav
      className="flex flex-wrap gap-2 border-b border-border/60 pb-4"
      aria-label={t("label")}
    >
      {NAV_ITEMS.map((item) => {
        const active = item.exact
          ? pathname === item.href || pathname.endsWith("/integrations")
          : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-primary text-primary-foreground"
                : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {t(item.key)}
          </Link>
        );
      })}
    </nav>
  );
}
