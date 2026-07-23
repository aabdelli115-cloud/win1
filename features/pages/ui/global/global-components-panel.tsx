"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GLOBAL_COMPONENT_TYPES } from "@/features/pages/lib/constants";
import { upsertGlobalComponentAction } from "@/features/pages/actions/library-actions";
import type { GlobalComponentType } from "@/features/pages/lib/types";
import { usePageBuilder } from "@/features/pages/ui/builder/page-builder";

export function GlobalComponentsPanel() {
  const t = useTranslations("pages");
  const { globalComponents } = usePageBuilder();
  const [pending, startTransition] = useTransition();

  function getConfig(type: GlobalComponentType) {
    return (
      (globalComponents.find((c) => c.component_type === type)?.config as Record<
        string,
        unknown
      >) ?? {}
    );
  }

  function getEnabled(type: GlobalComponentType) {
    const row = globalComponents.find((c) => c.component_type === type);
    return row?.enabled ?? false;
  }

  function save(
    type: GlobalComponentType,
    enabled: boolean,
    config: Record<string, unknown>,
  ) {
    startTransition(async () => {
      const result = await upsertGlobalComponentAction({
        componentType: type,
        enabled,
        config,
      });
      if (result.success) {
        toast.success(t("toast.globalSaved"));
      } else {
        toast.error(t("errors.unknown"));
      }
    });
  }

  return (
    <div className="space-y-4">
      {GLOBAL_COMPONENT_TYPES.map((type) => (
        <GlobalComponentForm
          key={type}
          type={type}
          enabled={getEnabled(type)}
          config={getConfig(type)}
          pending={pending}
          onSave={save}
        />
      ))}
    </div>
  );
}

function GlobalComponentForm({
  type,
  enabled,
  config,
  pending,
  onSave,
}: {
  type: GlobalComponentType;
  enabled: boolean;
  config: Record<string, unknown>;
  pending: boolean;
  onSave: (
    type: GlobalComponentType,
    enabled: boolean,
    config: Record<string, unknown>,
  ) => void;
}) {
  const t = useTranslations("pages");
  const [localEnabled, setLocalEnabled] = useState(enabled);
  const [text, setText] = useState(String(config.text ?? ""));
  const [url, setUrl] = useState(String(config.url ?? ""));

  return (
    <div className="rounded-lg border border-border p-3">
      <div className="flex items-center justify-between gap-2">
        <Label className="text-sm font-medium">
          {t(`global.${type}`)}
        </Label>
        <input
          type="checkbox"
          checked={localEnabled}
          onChange={(e) => setLocalEnabled(e.target.checked)}
          className="size-4 rounded border-input"
        />
      </div>
      <div className="mt-2 space-y-2">
        <Input
          placeholder={t("global.textPlaceholder")}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="text-xs"
        />
        <Input
          placeholder={t("global.urlPlaceholder")}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="text-xs"
        />
        <Button
          size="sm"
          variant="outline"
          className="w-full"
          disabled={pending}
          onClick={() =>
            onSave(type, localEnabled, { text, url })
          }
        >
          {t("global.save")}
        </Button>
      </div>
    </div>
  );
}
