"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/shared/i18n/navigation";
import { cn } from "@/shared/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard/apps", key: "marketplace" },
  { href: "/dashboard/apps/installed", key: "installed" },
  { href: "/dashboard/apps/developer", key: "developer" },
] as const;

export function AppsNav() {
  const t = useTranslations("apps.nav");
  const pathname = usePathname();

  return (
    <nav
      className="flex flex-wrap gap-2 border-b border-border/60 pb-4"
      aria-label={t("label")}
    >
      {NAV_ITEMS.map((item) => {
        const active =
          item.href === "/dashboard/apps"
            ? pathname === "/dashboard/apps" || pathname.endsWith("/dashboard/apps")
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80",
            )}
          >
            {t(item.key)}
          </Link>
        );
      })}
    </nav>
  );
}
