"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  Check,
  Loader2,
  Monitor,
  Smartphone,
  Tablet,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Link } from "@/shared/i18n/navigation";
import { isRtlLocale, type Locale } from "@/shared/i18n/config";
import { useLocale } from "next-intl";
import { saveThemeConfigAction } from "@/features/theme/actions/theme-actions";
import { AUTOSAVE_DEBOUNCE_MS, viewportWidth } from "@/features/theme/lib/constants";
import { CUSTOMIZER_SECTIONS, type CustomizerSection, type ThemeConfig } from "@/features/theme/lib/types";
import { themeErrorMessage } from "@/features/theme/lib/error-message";
import { CustomizerSectionContent } from "./customizer-section-content";
import { ThemePreviewRenderer } from "../preview/theme-preview-renderer";
import { cn } from "@/shared/lib/utils";

type SaveState = "idle" | "dirty" | "saving" | "saved" | "error";

type ThemeCustomizerProps = {
  themeId: string;
  themeName: string;
  storeId: string;
  storeName: string;
  initialConfig: ThemeConfig;
};

export function ThemeCustomizer({
  themeId,
  themeName,
  storeId,
  storeName,
  initialConfig,
}: ThemeCustomizerProps) {
  const t = useTranslations("themeBuilder");
  const locale = useLocale() as Locale;
  const rtl = isRtlLocale(locale);

  const [config, setConfig] = useState(initialConfig);
  const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify(initialConfig));
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [activeSection, setActiveSection] = useState<CustomizerSection>("branding");
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const autosaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isDirty = useMemo(
    () => JSON.stringify(config) !== savedSnapshot,
    [config, savedSnapshot],
  );

  const onChange = useCallback((patch: Partial<ThemeConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
    setSaveState("dirty");
  }, []);

  const persist = useCallback(async () => {
    setSaveState("saving");
    const result = await saveThemeConfigAction(themeId, config);

    if (result.success) {
      setSavedSnapshot(JSON.stringify(config));
      setSaveState("saved");
      setTimeout(() => setSaveState("idle"), 2000);
    } else {
      setSaveState("error");
      toast.error(themeErrorMessage(t, result.error));
    }
  }, [themeId, config, t]);

  useEffect(() => {
    if (!isDirty) return;

    if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    autosaveTimer.current = setTimeout(() => {
      void persist();
    }, AUTOSAVE_DEBOUNCE_MS);

    return () => {
      if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    };
  }, [isDirty, config, persist]);

  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      if (!isDirty) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  const sectionNav = CUSTOMIZER_SECTIONS.filter((s) => s !== "customJs" || config.customJs.length >= 0);

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col bg-surface">
      <header className="flex shrink-0 items-center justify-between border-b border-border/60 bg-background px-4 py-3">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/theme"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            {t("customizer.back")}
          </Link>
          <span className="text-sm font-semibold">{themeName}</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-border/60 p-0.5" role="group" aria-label={t("customizer.viewport.label")}>
            {(
              [
                { mode: "desktop" as const, icon: Monitor },
                { mode: "tablet" as const, icon: Tablet },
                { mode: "mobile" as const, icon: Smartphone },
              ] as const
            ).map(({ mode, icon: Icon }) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewport(mode)}
                className={cn(
                  "rounded-md p-1.5 transition-colors",
                  viewport === mode
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted",
                )}
                aria-label={t(`customizer.viewport.${mode}`)}
                aria-pressed={viewport === mode}
              >
                <Icon className="h-4 w-4" />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            {saveState === "saving" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : saveState === "saved" ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : null}
            <span>
              {saveState === "saving"
                ? t("customizer.saving")
                : saveState === "saved"
                  ? t("customizer.saved")
                  : isDirty
                    ? t("customizer.unsaved")
                    : t("customizer.allSaved")}
            </span>
          </div>

          <Button
            type="button"
            size="sm"
            disabled={!isDirty || saveState === "saving"}
            onClick={() => void persist()}
          >
            {t("customizer.save")}
          </Button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside
          className="w-56 shrink-0 overflow-y-auto border-e border-border/60 bg-background p-3"
          aria-label={t("customizer.leftSidebar")}
        >
          <nav className="space-y-0.5">
            {sectionNav.map((section) => (
              <button
                key={section}
                type="button"
                onClick={() => setActiveSection(section)}
                className={cn(
                  "w-full rounded-lg px-3 py-2 text-start text-sm transition-colors",
                  activeSection === section
                    ? "bg-primary/10 font-medium text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {t(`customizer.nav.${section}`)}
              </button>
            ))}
          </nav>
        </aside>

        <main className="flex min-w-0 flex-1 items-start justify-center overflow-auto bg-muted/30 p-6">
          <div
            className="overflow-hidden rounded-xl border border-border/60 bg-background shadow-lg transition-all duration-300"
            style={{
              width: viewportWidth(viewport),
              maxWidth: "100%",
              minHeight: viewport === "mobile" ? 667 : 800,
            }}
          >
            <ThemePreviewRenderer
              config={config}
              storeName={storeName}
              viewport={viewport}
              rtl={rtl}
            />
          </div>
        </main>

        <aside
          className="w-80 shrink-0 overflow-y-auto border-s border-border/60 bg-background p-4"
          aria-label={t("customizer.rightSidebar")}
        >
          <CustomizerSectionContent
            section={activeSection}
            config={config}
            storeId={storeId}
            storeName={storeName}
            onChange={onChange}
          />
        </aside>
      </div>
    </div>
  );
}
