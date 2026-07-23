"use client";



import { useLocale, useTranslations } from "next-intl";

import { Link, usePathname } from "@/shared/i18n/navigation";

import { AnimatePresence, motion } from "framer-motion";

import { ChevronLeft, ChevronRight, Sparkles, X } from "lucide-react";

import { siteConfig } from "@/shared/config/site";

import { isRtlLocale, type Locale } from "@/shared/i18n/config";

import { cn } from "@/shared/lib/utils";

import { Button } from "@/components/ui/button";

import { WinMaxLogo } from "@/shared/ui/winmax-logo";

import { getDashboardIcon } from "@/features/dashboard/ui/dashboard-icons";



type MerchantSidebarProps = {

  open?: boolean;

  collapsed?: boolean;

  onClose?: () => void;

  onToggleCollapse?: () => void;

};



const navGroups = ["main", "growth", "store", "settings"] as const;



export function MerchantSidebar({

  open = false,

  collapsed = false,

  onClose,

  onToggleCollapse,

}: MerchantSidebarProps) {

  const locale = useLocale() as Locale;

  const rtl = isRtlLocale(locale);

  const t = useTranslations("dashboard");

  const tCommon = useTranslations("common");

  const pathname = usePathname();



  const CollapseIcon = collapsed

    ? rtl

      ? ChevronLeft

      : ChevronRight

    : rtl

      ? ChevronRight

      : ChevronLeft;



  const sidebarContent = (

    <div className="flex h-full flex-col">

      <div

        className={cn(

          "flex h-[4.25rem] items-center gap-3 border-b border-sidebar-border",

          collapsed ? "justify-center px-3" : "px-5",

        )}

      >

        <WinMaxLogo size={collapsed ? "sm" : "md"} />

        {!collapsed && (

          <div className="min-w-0 flex-1">

            <p className="truncate text-sm font-semibold tracking-tight text-foreground">

              {tCommon("brand")}

            </p>

            <p className="truncate text-[11px] font-medium uppercase tracking-widest text-muted-foreground">

              {t("panelLabel")}

            </p>

          </div>

        )}

        {onClose ? (

          <Button

            variant="ghost"

            size="icon"

            className="shrink-0 text-muted-foreground lg:hidden"

            onClick={onClose}

            aria-label={tCommon("closeMenu")}

          >

            <X className="size-4" />

          </Button>

        ) : null}

      </div>



      <nav className="flex-1 overflow-y-auto px-3 py-4">

        {navGroups.map((group) => {

          const items = siteConfig.dashboard.merchant.filter(

            (item) => item.group === group,

          );



          return (

            <div key={group} className="mb-6 last:mb-0">

              {!collapsed && (

                <p className="mb-2.5 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/80">

                  {t(`navGroups.${group}`)}

                </p>

              )}

              <div className="space-y-0.5">

                {items.map((item) => {

                  const Icon = getDashboardIcon(item.icon);

                  const isActive =

                    pathname === item.href ||

                    (item.href !== "/dashboard" &&
                      !item.href.startsWith("/dashboard/settings") &&
                      pathname.startsWith(`${item.href}/`));



                  return (

                    <Link

                      key={item.href}

                      href={item.href}

                      onClick={onClose}

                      title={collapsed ? t(`nav.${item.key}`) : undefined}

                      className={cn(

                        "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-200",

                        isActive
                          ? "bg-primary/10 text-primary"
                          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-foreground",

                        collapsed && "justify-center px-2",

                      )}

                    >

                      {isActive && (

                        <span

                          className={cn(

                            "absolute inset-y-2 w-0.5 rounded-full bg-primary",

                            rtl ? "right-1.5" : "left-1.5",

                          )}

                        />

                      )}

                      <Icon

                        className={cn(

                          "size-[18px] shrink-0 transition-colors",

                          isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground",

                        )}

                        aria-hidden

                      />

                      {!collapsed && <span>{t(`nav.${item.key}`)}</span>}

                    </Link>

                  );

                })}

              </div>

            </div>

          );

        })}

      </nav>



      {!collapsed && (

        <div className="border-t border-sidebar-border p-4">

          <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-primary/5 to-white p-4 shadow-soft-md">

            <div className="pointer-events-none absolute -end-6 -top-6 size-24 rounded-full bg-primary/10 blur-2xl" />

            <div className="relative flex items-start gap-3">

              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/15">

                <Sparkles className="size-4 text-primary" aria-hidden />

              </div>

              <div className="min-w-0 space-y-1">

                <p className="text-xs font-semibold text-foreground">

                  {t("sidebarHint.title")}

                </p>

                <p className="text-[11px] leading-relaxed text-muted-foreground">

                  {t("sidebarHint.description")}

                </p>

              </div>

            </div>

          </div>

        </div>

      )}



      {onToggleCollapse ? (

        <div className="hidden border-t border-sidebar-border p-3 lg:block">

          <button

            type="button"

            onClick={onToggleCollapse}

            className="flex w-full items-center justify-center rounded-xl p-2.5 text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"

            aria-label={

              collapsed ? tCommon("expandSidebar") : tCommon("collapseSidebar")

            }

          >

            <CollapseIcon className="size-4" />

          </button>

        </div>

      ) : null}

    </div>

  );



  const slideOffset = rtl ? "100%" : "-100%";



  return (

    <>

      <aside

        className={cn(

          "hidden shrink-0 border-e border-sidebar-border bg-white transition-all duration-300 lg:fixed lg:inset-y-0 lg:z-30 lg:flex lg:flex-col",

          collapsed ? "lg:w-[76px]" : "lg:w-[17.5rem]",

        )}

      >

        {sidebarContent}

      </aside>



      <AnimatePresence>

        {open ? (

          <>

            <motion.div

              initial={{ opacity: 0 }}

              animate={{ opacity: 1 }}

              exit={{ opacity: 0 }}

              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"

              onClick={onClose}

            />

            <motion.aside

              initial={{ x: slideOffset }}

              animate={{ x: 0 }}

              exit={{ x: slideOffset }}

              transition={{ type: "spring", damping: 28, stiffness: 320 }}

              className={cn(

                "fixed inset-y-0 z-50 flex w-[18rem] flex-col border-e border-sidebar-border bg-white lg:hidden",

                rtl ? "end-0" : "start-0",

              )}

            >

              {sidebarContent}

            </motion.aside>

          </>

        ) : null}

      </AnimatePresence>

    </>

  );

}

