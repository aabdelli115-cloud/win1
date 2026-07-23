"use client";

import { useTranslations } from "next-intl";
import {
  Copy,
  History,
  Monitor,
  Redo2,
  Rocket,
  Save,
  Smartphone,
  Tablet,
  Undo2,
} from "lucide-react";
import { Link } from "@/shared/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DEVICE_BREAKPOINTS } from "@/features/pages/lib/constants";
import type { DeviceBreakpoint } from "@/features/pages/lib/types";
import { duplicateLandingPageAction } from "@/features/pages/actions/page-actions";
import { usePageBuilder } from "@/features/pages/ui/builder/page-builder";
import { toast } from "sonner";

type BuilderToolbarProps = {
  saving: boolean;
  onSave: () => void;
  onPublish: () => void;
  onHistoryOpen: () => void;
};

const devices: { id: DeviceBreakpoint; icon: typeof Monitor; width: number }[] =
  [
    { id: "desktop", icon: Monitor, width: DEVICE_BREAKPOINTS.desktop },
    { id: "tablet", icon: Tablet, width: DEVICE_BREAKPOINTS.tablet },
    { id: "mobile", icon: Smartphone, width: DEVICE_BREAKPOINTS.mobile },
  ];

export function BuilderToolbar({
  saving,
  onSave,
  onPublish,
  onHistoryOpen,
}: BuilderToolbarProps) {
  const t = useTranslations("pages");
  const {
    pageId,
    storeSlug,
    state,
    dispatch,
    breakpoint,
    setBreakpoint,
    undo,
    redo,
    canUndo,
    canRedo,
  } = usePageBuilder();

  async function handleDuplicate() {
    const result = await duplicateLandingPageAction(pageId);
    if (result.success && result.data) {
      toast.success(t("toast.duplicated"));
      window.location.href = `/dashboard/pages/${result.data.id}/edit`;
    } else {
      toast.error(t("errors.unknown"));
    }
  }

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-card px-4">
      <Input
        value={state.name}
        onChange={(e) => dispatch({ type: "SET_NAME", name: e.target.value })}
        className="max-w-[200px] font-medium"
        aria-label={t("builder.pageName")}
      />

      <div className="flex items-center gap-1 border-s border-border ps-3">
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          disabled={!canUndo}
          onClick={undo}
        >
          <Undo2 className="size-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          disabled={!canRedo}
          onClick={redo}
        >
          <Redo2 className="size-4" />
        </Button>
      </div>

      <div className="flex items-center gap-1 border-s border-border ps-3">
        {devices.map(({ id, icon: Icon }) => (
          <Button
            key={id}
            variant={breakpoint === id ? "secondary" : "ghost"}
            size="icon"
            className="size-8"
            onClick={() => setBreakpoint(id)}
          >
            <Icon className="size-4" />
            <span className="sr-only">{t(`builder.devices.${id}`)}</span>
          </Button>
        ))}
      </div>

      <div className="ms-auto flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={onHistoryOpen}>
          <History className="size-4" />
          {t("builder.history")}
        </Button>
        <Button variant="outline" size="sm" asChild>
          <Link
            href={`/stores/${storeSlug}/p/${state.slug}`}
            target="_blank"
          >
            {t("actions.preview")}
          </Link>
        </Button>
        <Button variant="outline" size="sm" onClick={handleDuplicate}>
          <Copy className="size-4" />
          {t("actions.duplicate")}
        </Button>
        <Button variant="outline" size="sm" onClick={onSave} disabled={saving}>
          <Save className="size-4" />
          {t("builder.saveDraft")}
        </Button>
        <Button size="sm" onClick={onPublish} disabled={saving}>
          <Rocket className="size-4" />
          {t("actions.publish")}
        </Button>
      </div>
    </header>
  );
}
