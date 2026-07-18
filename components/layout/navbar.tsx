"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/shared/i18n/navigation";
import { siteConfig } from "@/shared/config/site";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { WinMaxLogo } from "@/shared/ui/winmax-logo";
import { cn } from "@/shared/lib/utils";

export function Navbar() {
  const t = useTranslations("nav");
  const tCommon = useTranslations("common");
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border/60 bg-white/90 backdrop-blur-xl">
      <nav className="winmax-container flex h-16 items-center justify-between lg:h-[4.25rem]">
        <Link href="/" className="flex items-center gap-2.5">
          <WinMaxLogo size="sm" />
          <span className="text-lg font-bold tracking-tight text-foreground">
            {tCommon("brand")}
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {siteConfig.routes.marketing.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                pathname === item.href ? "text-primary" : "text-muted-foreground",
              )}
            >
              {t(item.key)}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <LanguageSwitcher />
          <Button variant="ghost" asChild>
            <Link href={siteConfig.routes.auth.login}>{t("login")}</Link>
          </Button>
          <Button asChild>
            <Link href={siteConfig.routes.auth.register}>{t("getStarted")}</Link>
          </Button>
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-xl p-2 text-foreground md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? tCommon("closeMenu") : tCommon("openMenu")}
        >
          {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-border bg-white md:hidden"
          >
            <div className="winmax-container flex flex-col gap-1 py-4">
              {siteConfig.routes.marketing.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-xl px-4 py-3 text-sm font-medium transition-colors hover:bg-surface",
                    pathname === item.href ? "bg-primary/5 text-primary" : "text-foreground",
                  )}
                >
                  {t(item.key)}
                </Link>
              ))}
              <div className="mt-3 border-t border-border pt-4">
                <LanguageSwitcher className="mb-3 w-full" />
                <div className="flex flex-col gap-2">
                  <Button variant="outline" asChild>
                    <Link href={siteConfig.routes.auth.login} onClick={() => setMobileOpen(false)}>
                      {t("login")}
                    </Link>
                  </Button>
                  <Button asChild>
                    <Link href={siteConfig.routes.auth.register} onClick={() => setMobileOpen(false)}>
                      {t("getStarted")}
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
