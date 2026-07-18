"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/shared/i18n/navigation";
import { locales, localeLabels, type Locale } from "@/shared/i18n/config";
import { cn } from "@/shared/lib/utils";
import { Globe } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTransition } from "react";

export function LanguageSwitcher({ className }: { className?: string }) {
  const t = useTranslations("common");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  function onChange(nextLocale: Locale) {
    startTransition(() => {
      router.replace(pathname, { locale: nextLocale });
    });
  }

  return (
    <div className={cn("relative", className)}>
      <label htmlFor="language-select" className="sr-only">
        {t("selectLanguage")}
      </label>
      <div className="relative flex items-center">
        <Globe
          className="pointer-events-none absolute start-3 h-4 w-4 text-muted-foreground"
          aria-hidden
        />
        <select
          id="language-select"
          value={locale}
          onChange={(e) => onChange(e.target.value as Locale)}
          disabled={isPending}
          aria-label={t("selectLanguage")}
          className={cn(
            "h-9 appearance-none rounded-xl border border-input bg-background py-1.5 text-sm shadow-soft transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            "ps-9 pe-8",
            isPending && "opacity-60",
          )}
        >
          {locales.map((loc) => (
            <option key={loc} value={loc}>
              {localeLabels[loc]}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
