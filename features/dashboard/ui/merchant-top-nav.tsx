"use client";

import { useTranslations } from "next-intl";
import { Bell, ExternalLink, Menu, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LanguageSwitcher } from "@/components/layout/language-switcher";

type MerchantTopNavProps = {
  onMenuClick?: () => void;
};

export function MerchantTopNav({ onMenuClick }: MerchantTopNavProps) {
  const t = useTranslations("dashboard");

  return (
    <header className="sticky top-0 z-20 flex h-[4.25rem] items-center gap-3 border-b border-border bg-white px-4 sm:gap-4 sm:px-8">
      <Button
        variant="ghost"
        size="icon"
        className="text-muted-foreground lg:hidden"
        onClick={onMenuClick}
        aria-label="Open menu"
      >
        <Menu className="size-5" />
      </Button>

      <div className="relative ms-auto w-full max-w-sm">
        <Search
          className="pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 text-muted-foreground start-3.5"
          aria-hidden
        />
        <Input
          placeholder={t("searchPlaceholder")}
          className="h-10 border-border bg-surface ps-10"
          aria-label={t("searchPlaceholder")}
          readOnly
        />
      </div>

      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <Button
          variant="outline"
          size="sm"
          className="hidden border-border bg-white sm:inline-flex"
          type="button"
        >
          <ExternalLink className="size-4 text-primary" aria-hidden />
          <span className="hidden md:inline">{t("viewStore")}</span>
        </Button>

        <LanguageSwitcher className="hidden sm:block" />

        <Button
          variant="ghost"
          size="icon"
          type="button"
          className="relative text-muted-foreground"
          aria-label={t("notifications")}
        >
          <Bell className="size-4" />
          <span className="absolute end-2 top-2 size-1.5 rounded-full bg-primary" />
        </Button>

        <div
          className="flex size-9 items-center justify-center rounded-full border border-border bg-primary/10 text-xs font-bold text-primary"
          aria-label={t("profile")}
        >
          WM
        </div>
      </div>
    </header>
  );
}
