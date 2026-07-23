"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import {
  Copy,
  Download,
  ExternalLink,
  MoreHorizontal,
  Palette,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "@/shared/i18n/navigation";
import {
  activateThemeAction,
  deleteThemeAction,
  duplicateThemeAction,
  exportThemeAction,
  importThemeAction,
} from "@/features/theme/actions/theme-actions";
import { getPresetDisplayGradient } from "@/features/theme/lib/presets";
import { themeErrorMessage } from "@/features/theme/lib/error-message";
import type { StoreThemeRow, ThemePreset } from "@/features/theme/lib/types";
import { cn } from "@/shared/lib/utils";

type ThemeManagerCardProps = {
  theme: StoreThemeRow;
  storeSlug: string;
  onRefresh: () => void;
};

export function ThemeManagerCard({ theme, storeSlug, onRefresh }: ThemeManagerCardProps) {
  const t = useTranslations("themeBuilder");
  const [pending, startTransition] = useTransition();
  const preset = theme.preset ?? "default";
  const gradient = getPresetDisplayGradient(preset as ThemePreset);

  function runAction(action: () => Promise<{ success: boolean; error?: string }>, successMsg: string) {
    startTransition(async () => {
      const result = await action();
      if (result.success) {
        toast.success(successMsg);
        onRefresh();
      } else {
        toast.error(themeErrorMessage(t, result.error ?? "generic"));
      }
    });
  }

  async function handleExport() {
    const result = await exportThemeAction(theme.id);
    if (!result.success) {
      toast.error(themeErrorMessage(t, result.error));
      return;
    }

    const blob = new Blob([JSON.stringify(result.payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${theme.slug}-theme.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t("manager.exportSuccess"));
  }

  return (
    <Card className={cn("overflow-hidden", theme.is_active && "ring-2 ring-primary")}>
      <div className={cn("aspect-[4/3] bg-gradient-to-br", gradient)}>
        <div className="flex h-full flex-col gap-2 p-4">
          <div className="h-3 w-1/3 rounded-full bg-foreground/10" />
          <div className="mt-auto grid grid-cols-3 gap-2">
            <div className="h-16 rounded-lg bg-background/60" />
            <div className="h-16 rounded-lg bg-background/60" />
            <div className="h-16 rounded-lg bg-background/60" />
          </div>
        </div>
      </div>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base">{theme.name}</CardTitle>
          <div className="flex gap-1.5">
            <Badge variant="outline">{t("manager.free")}</Badge>
            {theme.is_active ? (
              <Badge variant="default">{t("manager.active")}</Badge>
            ) : null}
            {theme.is_system ? (
              <Badge variant="secondary">{t("manager.system")}</Badge>
            ) : null}
          </div>
        </div>
        <CardDescription>
          {theme.preset
            ? t(`presets.${theme.preset}.description`)
            : t("manager.customDescription")}
        </CardDescription>
      </CardHeader>
      <CardFooter className="gap-2 pt-0">
        <Button variant="default" size="sm" type="button" className="flex-1" asChild>
          <Link href={`/dashboard/theme/${theme.id}/customize`}>
            <Palette className="me-1.5 h-3.5 w-3.5" />
            {t("manager.customize")}
          </Link>
        </Button>

        {!theme.is_active ? (
          <Button
            variant="outline"
            size="sm"
            type="button"
            disabled={pending}
            onClick={() =>
              runAction(() => activateThemeAction(theme.id), t("manager.activateSuccess"))
            }
          >
            {t("manager.activate")}
          </Button>
        ) : (
          <Button variant="outline" size="sm" type="button" asChild>
            <a
              href={`/stores/${storeSlug}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </Button>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" type="button" aria-label={t("manager.moreActions")}>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => void handleExport()}>
              <Download className="me-2 h-4 w-4" />
              {t("manager.export")}
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={pending}
              onClick={() =>
                runAction(
                  () => duplicateThemeAction(theme.id),
                  t("manager.duplicateSuccess"),
                )
              }
            >
              <Copy className="me-2 h-4 w-4" />
              {t("manager.duplicate")}
            </DropdownMenuItem>
            {!theme.is_system ? (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  disabled={pending || theme.is_active}
                  className="text-destructive focus:text-destructive"
                  onClick={() =>
                    runAction(() => deleteThemeAction(theme.id), t("manager.deleteSuccess"))
                  }
                >
                  <Trash2 className="me-2 h-4 w-4" />
                  {t("manager.delete")}
                </DropdownMenuItem>
              </>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
      </CardFooter>
    </Card>
  );
}

type ThemeManagerProps = {
  themes: StoreThemeRow[];
  storeSlug: string;
};

export function ThemeManager({ themes: initialThemes, storeSlug }: ThemeManagerProps) {
  const t = useTranslations("themeBuilder");
  const [themes] = useState(initialThemes);
  const [pending, startTransition] = useTransition();

  function refresh() {
    window.location.reload();
  }

  function handleCreate(preset: ThemePreset) {
    startTransition(async () => {
      const { createThemeAction } = await import("@/features/theme/actions/theme-actions");
      const result = await createThemeAction(t(`presets.${preset}.name`), preset);
      if (result.success) {
        toast.success(t("manager.createSuccess"));
        if (result.themeId) {
          window.location.href = `/dashboard/theme/${result.themeId}/customize`;
        }
      } else {
        toast.error(themeErrorMessage(t, result.error ?? "generic"));
      }
    });
  }

  async function handleImport(file: File) {
    const text = await file.text();
    startTransition(async () => {
      const result = await importThemeAction(text);
      if (result.success) {
        toast.success(t("manager.importSuccess"));
        refresh();
      } else {
        toast.error(themeErrorMessage(t, result.error));
      }
    });
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          disabled={pending}
          onClick={() => handleCreate("modern")}
        >
          <Palette className="me-2 h-4 w-4" />
          {t("manager.createNew")}
        </Button>

        <label className="inline-flex cursor-pointer">
          <input
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleImport(file);
              e.target.value = "";
            }}
          />
          <Button type="button" variant="outline" asChild>
            <span>
              <Upload className="me-2 h-4 w-4" />
              {t("manager.import")}
            </span>
          </Button>
        </label>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {themes.map((theme) => (
          <ThemeManagerCard
            key={theme.id}
            theme={theme}
            storeSlug={storeSlug}
            onRefresh={refresh}
          />
        ))}
      </div>
    </div>
  );
}
