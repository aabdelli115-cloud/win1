"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import { siteConfig } from "@/shared/config/site";
import { WinMaxLogo } from "@/shared/ui/winmax-logo";

export function Footer() {
  const t = useTranslations("footer");
  const tCommon = useTranslations("common");
  const currentYear = new Date().getFullYear();

  const sections = [
    { title: t("product"), links: siteConfig.routes.footer.product },
    { title: t("company"), links: siteConfig.routes.footer.company },
    { title: t("legal"), links: siteConfig.routes.footer.legal },
  ] as const;

  return (
    <footer className="border-t border-border bg-white">
      <div className="winmax-container py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2.5">
              <WinMaxLogo size="sm" />
              <span className="text-lg font-bold tracking-tight text-foreground">
                {tCommon("brand")}
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              {t("description")}
            </p>
          </div>

          {sections.map((section) => (
            <div key={section.title}>
              <h4 className="text-sm font-bold text-foreground">{section.title}</h4>
              <ul className="mt-4 space-y-3">
                {section.links.map((item) => (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      {t(`links.${item.key}`)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 sm:flex-row">
          <p className="text-sm text-muted-foreground">
            &copy; {currentYear} {tCommon("brand")}. {tCommon("rightsReserved")}
          </p>
          <p className="text-sm text-muted-foreground">{t("tagline")}</p>
        </div>
      </div>
    </footer>
  );
}
