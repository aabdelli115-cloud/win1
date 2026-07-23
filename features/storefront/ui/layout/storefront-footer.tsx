"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import type { ThemeConfig } from "@/features/theme/lib/types";
import { storePath } from "@/features/storefront/lib/urls";

type StorefrontFooterProps = {
  storeSlug: string;
  storeName: string;
  config: ThemeConfig;
};

export function StorefrontFooter({
  storeSlug,
  storeName,
  config,
}: StorefrontFooterProps) {
  const t = useTranslations("storefront");
  const copyright = (config.footer.copyrightText || t("footer.copyright"))
    .replace("{year}", String(new Date().getFullYear()))
    .replace("{storeName}", storeName);

  const columns = config.footer.columns.length
    ? config.footer.columns
    : [
        {
          id: "shop",
          title: t("footer.shop"),
          links: [{ label: t("nav.shop"), href: "#products" }],
        },
      ];

  const resolveHref = (href: string) => {
    if (href.startsWith("http") || href.startsWith("#")) return href;
    if (href.startsWith("/stores/")) return href;
    return storePath(storeSlug, href.startsWith("/") ? href : `/${href}`);
  };

  return (
    <footer
      className="mt-auto border-t border-[var(--theme-border)] bg-[var(--theme-surface)]"
      style={
        config.footer.backgroundColor
          ? { backgroundColor: config.footer.backgroundColor }
          : undefined
      }
    >
      <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
            <p className="text-lg font-bold">{storeName}</p>
            <p className="text-sm text-[var(--theme-muted-text)]">
              {t("footer.tagline")}
            </p>
          </div>

          {columns.map((column) => (
            <div key={column.id}>
              <p className="mb-3 text-sm font-semibold uppercase tracking-wider">
                {column.title}
              </p>
              <ul className="space-y-2">
                {column.links.map((link) => (
                  <li key={`${column.id}-${link.label}`}>
                    <Link
                      href={resolveHref(link.href)}
                      className="text-sm text-[var(--theme-muted-text)] transition-colors hover:text-[var(--theme-text)]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-[var(--theme-border)] pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[var(--theme-muted-text)]">{copyright}</p>
          {config.footer.showPaymentIcons ? (
            <p className="text-xs text-[var(--theme-muted-text)]">
              {t("footer.codOnly")}
            </p>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
