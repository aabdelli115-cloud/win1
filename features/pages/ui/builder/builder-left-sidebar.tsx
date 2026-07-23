"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { translatePagesKey } from "@/features/pages/lib/i18n";
import { createDefaultSection } from "@/features/pages/lib/sections/defaults";
import {
  getSectionsByCategory,
} from "@/features/pages/lib/sections/registry";
import { templates } from "@/features/pages/lib/templates";
import type { SectionType } from "@/features/pages/lib/types";
import { usePageBuilder } from "@/features/pages/ui/builder/page-builder";
import { GlobalComponentsPanel } from "@/features/pages/ui/global/global-components-panel";
import { MediaLibraryPanel } from "@/features/pages/ui/media/media-library-panel";
import { cn } from "@/shared/lib/utils";

type Tab = "sections" | "blocks" | "templates" | "saved" | "global" | "media";

export function BuilderLeftSidebar() {
  const t = useTranslations("pages");
  const [tab, setTab] = useState<Tab>("sections");
  const { dispatch, savedSections } = usePageBuilder();

  const tabs: { id: Tab; label: string }[] = [
    { id: "sections", label: t("builder.tabs.sections") },
    { id: "blocks", label: t("builder.tabs.blocks") },
    { id: "templates", label: t("builder.tabs.templates") },
    { id: "saved", label: t("builder.tabs.saved") },
    { id: "global", label: t("builder.tabs.global") },
    { id: "media", label: t("builder.tabs.media") },
  ];

  function insertSection(type: SectionType) {
    const section = createDefaultSection(type);
    dispatch({ type: "ADD_SECTION", section });
  }

  function applyTemplate(templateId: string) {
    const template = templates.find((t) => t.id === templateId);
    if (!template) return;
    dispatch({ type: "SET_DOCUMENT", document: template.build() });
  }

  return (
    <aside className="flex w-72 shrink-0 flex-col border-e border-border bg-card">
      <div className="flex flex-wrap gap-1 border-b border-border p-2">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              "rounded-md px-2 py-1 text-xs font-medium transition-colors",
              tab === id
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {tab === "sections" && (
          <SectionGrid
            items={getSectionsByCategory("sections")}
            onInsert={insertSection}
          />
        )}
        {tab === "blocks" && (
          <SectionGrid
            items={getSectionsByCategory("blocks")}
            onInsert={insertSection}
          />
        )}
        {tab === "templates" && (
          <div className="space-y-2">
            {templates.map((template) => (
              <button
                key={template.id}
                type="button"
                onClick={() => applyTemplate(template.id)}
                className="winmax-card w-full rounded-lg border border-border p-3 text-start transition-colors hover:border-primary/40"
              >
                <p className="text-sm font-medium">{translatePagesKey(t, template.nameKey)}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {translatePagesKey(t, template.descriptionKey)}
                </p>
              </button>
            ))}
          </div>
        )}
        {tab === "saved" && (
          <div className="space-y-2">
            {savedSections.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {t("builder.noSavedSections")}
              </p>
            ) : (
              savedSections.map((saved) => (
                <button
                  key={saved.id}
                  type="button"
                  onClick={() => {
                    const parsed = saved.section as { type?: SectionType };
                    if (parsed && typeof parsed === "object" && "type" in parsed) {
                      dispatch({
                        type: "ADD_SECTION",
                        section: saved.section as ReturnType<
                          typeof createDefaultSection
                        >,
                      });
                    }
                  }}
                  className="winmax-card w-full rounded-lg border border-border p-3 text-start text-sm hover:border-primary/40"
                >
                  {saved.name}
                </button>
              ))
            )}
          </div>
        )}
        {tab === "global" && <GlobalComponentsPanel />}
        {tab === "media" && <MediaLibraryPanel />}
      </div>
    </aside>
  );
}

function SectionGrid({
  items,
  onInsert,
}: {
  items: ReturnType<typeof getSectionsByCategory>;
  onInsert: (type: SectionType) => void;
}) {
  const t = useTranslations("pages");

  return (
    <div className="grid grid-cols-2 gap-2">
      {items.map((entry) => (
        <button
          key={entry.type}
          type="button"
          onClick={() => onInsert(entry.type)}
          className="rounded-lg border border-border bg-background p-2 text-start text-xs font-medium transition-colors hover:border-primary/40 hover:bg-muted/50"
        >
          {translatePagesKey(t, entry.labelKey)}
        </button>
      ))}
    </div>
  );
}
