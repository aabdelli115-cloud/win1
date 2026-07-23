"use client";

import { useCallback, useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import type { ThemeConfig } from "@/features/theme/lib/types";
import { storePath } from "@/features/storefront/lib/urls";
import { cn } from "@/shared/lib/utils";

import { HeaderShoppingLinks } from "@/features/storefront/ui/layout/header-shopping-links";

type StorefrontHeaderProps = {
  storeSlug: string;
  storeName: string;
  logoUrl?: string | null;
  config: ThemeConfig;
  localeTag: string;
};

export function StorefrontHeader({
  storeSlug,
  storeName,
  logoUrl,
  config,
  localeTag,
}: StorefrontHeaderProps) {
  const t = useTranslations("storefront");
  const [menuOpen, setMenuOpen] = useState(false);
  const homeHref = storePath(storeSlug);

  const navItems = config.navigation.items.length
    ? config.navigation.items
    : [
        { id: "home", label: t("nav.home"), href: "", icon: null },
        { id: "shop", label: t("nav.shop"), href: "#products", icon: null },
      ];

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen, closeMenu]);

  const resolveHref = (href: string) => {
    if (!href || href === "" || href === "/") return homeHref;
    if (href.startsWith("http") || href.startsWith("#")) return href;
    if (href.startsWith("/stores/")) return href;
    return storePath(storeSlug, href.startsWith("/") ? href : `/${href}`);
  };

  return (
    <>
      <header
        className={cn(
          "storefront-header flex items-center justify-between gap-4 px-4 sm:px-6",
          config.header.sticky && "storefront-header-sticky",
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-lg lg:hidden"
            onClick={() => setMenuOpen(true)}
            aria-expanded={menuOpen}
            aria-controls="storefront-mobile-menu"
            aria-label={t("nav.openMenu")}
          >
            <Menu className="size-5" aria-hidden />
          </button>

          <Link href={homeHref} className="flex min-w-0 items-center gap-2">
            {logoUrl || config.branding.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoUrl ?? config.branding.logoUrl ?? ""}
                alt={storeName}
                className="h-8 max-w-[140px] object-contain"
                width={140}
                height={32}
              />
            ) : (
              <span className="truncate text-base font-bold">{storeName}</span>
            )}
          </Link>
        </div>

        <nav
          className="hidden items-center gap-6 text-sm font-medium lg:flex"
          aria-label={t("nav.main")}
        >
          {navItems.slice(0, 6).map((item) => (
            <Link
              key={item.id}
              href={resolveHref(item.href)}
              className="text-[var(--theme-muted-text)] transition-colors hover:text-[var(--theme-text)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <HeaderShoppingLinks
          storeSlug={storeSlug}
          localeTag={localeTag}
          showSearch={config.header.showSearch}
          showWishlist={config.header.showWishlist}
        />
      </header>

      {menuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            onClick={closeMenu}
            aria-label={t("nav.closeMenu")}
          />
          <div
            id="storefront-mobile-menu"
            className="absolute inset-y-0 start-0 w-[min(100%,320px)] bg-[var(--theme-card)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--theme-border)] px-4 py-4">
              <span className="font-semibold">{storeName}</span>
              <button
                type="button"
                onClick={closeMenu}
                className="inline-flex size-10 items-center justify-center rounded-lg"
                aria-label={t("nav.closeMenu")}
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>
            <nav className="flex flex-col gap-1 p-4" aria-label={t("nav.main")}>
              {navItems.map((item) => (
                <Link
                  key={item.id}
                  href={resolveHref(item.href)}
                  onClick={closeMenu}
                  className="rounded-lg px-3 py-3 text-base font-medium transition-colors hover:bg-[var(--theme-surface)]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      ) : null}
    </>
  );
}
