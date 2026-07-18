"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/shared/i18n/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  BarChart3,
  Settings,
  Shield,
  Store,
  CreditCard,
  Server,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { siteConfig } from "@/shared/config/site";
import { isRtlLocale, type Locale } from "@/shared/i18n/config";

const iconMap: Record<string, LucideIcon> = {
  "layout-dashboard": LayoutDashboard,
  package: Package,
  "shopping-cart": ShoppingCart,
  users: Users,
  "bar-chart-3": BarChart3,
  settings: Settings,
  shield: Shield,
  store: Store,
  "credit-card": CreditCard,
  server: Server,
};

interface SidebarProps {
  variant: "user" | "admin";
  collapsed?: boolean;
  onToggle?: () => void;
}

export function Sidebar({ variant, collapsed = false, onToggle }: SidebarProps) {
  const locale = useLocale() as Locale;
  const rtl = isRtlLocale(locale);
  const t = useTranslations(variant === "admin" ? "admin" : "dashboard");
  const tCommon = useTranslations("common");
  const pathname = usePathname();
  const items =
    variant === "admin"
      ? siteConfig.dashboard.admin
      : siteConfig.dashboard.merchant;

  const CollapseIcon = collapsed
    ? rtl
      ? ChevronLeft
      : ChevronRight
    : rtl
      ? ChevronRight
      : ChevronLeft;

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-e bg-sidebar transition-all duration-300",
        collapsed ? "w-[72px]" : "w-64",
      )}
    >
      <div className="flex h-16 items-center gap-2.5 border-b px-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary">
          <Sparkles className="h-4 w-4 text-white" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-foreground">
              {tCommon("brand")}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {t("panelLabel")}
            </p>
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {items.map((item) => {
          const Icon = iconMap[item.icon] ?? LayoutDashboard;
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" &&
              item.href !== "/admin" &&
              pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                collapsed && "justify-center px-2",
              )}
              title={collapsed ? t(`nav.${item.key}`) : undefined}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span>{t(`nav.${item.key}`)}</span>}
            </Link>
          );
        })}
      </nav>

      {onToggle && (
        <div className="border-t p-3">
          <button
            type="button"
            onClick={onToggle}
            className="flex w-full items-center justify-center rounded-xl p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label={
              collapsed ? tCommon("expandSidebar") : tCommon("collapseSidebar")
            }
          >
            <CollapseIcon className="h-4 w-4" />
          </button>
        </div>
      )}
    </aside>
  );
}
